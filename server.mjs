import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { realpath, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { pipeline } from "node:stream/promises";
import { readPort } from "./scripts/port.mjs";
import { createContentApi } from "./server/content-api.mjs";
import { authorizeAdmin } from "./server/auth-adapter.mjs";
import { createMysqlRepository } from "./server/mysql/repository.mjs";
import { migrate } from "./server/mysql/migrate.mjs";

const defaultRoot = fileURLToPath(new URL("./dist/", import.meta.url));
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json",
  ".pdf": "application/pdf",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".wasm": "application/wasm",
  ".webmanifest": "application/manifest+json",
  ".mp4": "video/mp4",
  ".zip": "application/zip",
};
const inside = (root, path) => path === root || path.startsWith(root + sep);

/** Serve only the built app, never source files, environment files, or uploads. */
export async function createAppServer({ root = defaultRoot, contentApi = createContentApi({ authorize: authorizeAdmin }) } = {}) {
  root = await realpath(root);
  await stat(resolve(root, "index.html")); // Fail fast when npm run build was skipped.
  const server = createServer(async (req, res) => {
    const finish = (status, message, headers = {}) => {
      res.writeHead(status, {
        "Content-Type": "text/plain; charset=utf-8",
        ...headers,
      });
      res.end(req.method === "HEAD" ? undefined : message);
    };
    try {
      res.setHeader("X-Content-Type-Options", "nosniff");
      let pathname;
      try {
        pathname = decodeURIComponent(
          new URL(req.url, "http://localhost").pathname,
        );
      } catch {
        return finish(400, "Malformed URL");
      }
      if (pathname.includes("\0") || pathname.includes("\\"))
        return finish(400, "Invalid path");
      if (await contentApi(req, res, pathname)) return;
      if (req.method !== "GET" && req.method !== "HEAD")
        return finish(405, "Method not allowed", { Allow: "GET, HEAD" });
      if (pathname.split("/").some((part) => part.startsWith(".")))
        return finish(404, "Not found");
      let file = resolve(root, "." + pathname);
      if (!inside(root, file)) return finish(404, "Not found");
      let info;
      try {
        info = await stat(file);
        if (info.isDirectory()) {
          file = resolve(file, "index.html");
          info = await stat(file);
        }
        if (!info.isFile()) return finish(404, "Not found");
      } catch (error) {
        if (!["ENOENT", "ENOTDIR"].includes(error.code)) throw error;
        // Missing static assets must return a real 404, not HTML pretending to be a PDF/JS file.
        if (extname(pathname) || /^\/(assets|docs|images)(\/|$)/.test(pathname))
          return finish(404, "Not found");
        file = resolve(root, "index.html");
        info = await stat(file);
      }
      if (!inside(root, await realpath(file))) return finish(404, "Not found");
      const etag = `"${info.size.toString(16)}-${Math.trunc(info.mtimeMs).toString(16)}"`;
      res.setHeader(
        "Content-Type",
        mime[extname(file).toLowerCase()] || "application/octet-stream",
      );
      res.setHeader("Accept-Ranges", "bytes");
      res.setHeader("ETag", etag);
      res.setHeader("Last-Modified", info.mtime.toUTCString());
      res.setHeader(
        "Cache-Control",
        file.endsWith(".html")
          ? "no-cache"
          : file.startsWith(resolve(root, "assets") + sep)
            ? "public, max-age=31536000, immutable"
            : "public, max-age=3600",
      );
      if (req.headers["if-none-match"]?.split(/\s*,\s*/).includes(etag)) {
        res.writeHead(304);
        return res.end();
      }
      let start = 0,
        end = info.size - 1,
        status = 200;
      if (
        req.headers.range &&
        (!req.headers["if-range"] || req.headers["if-range"] === etag)
      ) {
        const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        if (range && (range[1] || range[2])) {
          if (!range[1]) start = Math.max(0, info.size - Number(range[2]));
          else {
            start = Number(range[1]);
            if (range[2]) end = Math.min(end, Number(range[2]));
          }
        }
        if (
          !range ||
          (!range[1] && !range[2]) ||
          !Number.isSafeInteger(start) ||
          !Number.isSafeInteger(end) ||
          start > end ||
          start >= info.size
        ) {
          return finish(416, "Range not satisfiable", {
            "Content-Range": `bytes */${info.size}`,
          });
        }
        status = 206;
        res.setHeader("Content-Range", `bytes ${start}-${end}/${info.size}`);
      }
      res.setHeader("Content-Length", String(Math.max(0, end - start + 1)));
      res.writeHead(status);
      if (req.method === "HEAD" || !info.size) return res.end();
      await pipeline(createReadStream(file, { start, end }), res);
    } catch (error) {
      if (req.destroyed || res.destroyed) return;
      console.error("Static server request failed:", error.code || error.name);
      if (!res.headersSent) finish(500, "Internal server error");
      else res.destroy();
    }
  });
  server.requestTimeout = 30000;
  server.headersTimeout = 15000;
  return server;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const port = readPort(3000);
    if (![undefined, "false", "true"].includes(process.env.MYSQL_MIGRATE_ON_START))
      throw new Error("MYSQL_MIGRATE_ON_START must be true or false.");
    if (process.env.MYSQL_MIGRATE_ON_START === "true") {
      const repository = createMysqlRepository();
      try { await migrate(repository.getPool()); }
      finally { await repository.close(); }
    }
    // TEMPORARY BOOTSTRAP — remove after migration confirmed; controlled by MYSQL_MIGRATE_ONCE secret
    if (process.env.MYSQL_MIGRATE_ONCE === "true") {
      const migrateTag = '[migrate-once]';
      const repository = createMysqlRepository();
      try {
        const pool = repository.getPool();
        // Pre-flight: confirm DB_NAME match and empty application tables
        const c = await pool.getConnection();
        let dbName, tableCount;
        try {
          const [[row]] = await c.execute('SELECT DATABASE() AS d');
          dbName = row.d;
          const [tables] = await c.execute('SHOW TABLES');
          tableCount = tables.length;
        } finally { c.release(); }
        if (dbName !== process.env.DB_NAME) {
          console.error(migrateTag, JSON.stringify({ ok: false, category: 'DB_NAME_MISMATCH', selected: '[redacted]', expected: '[redacted]' }));
        } else if (tableCount > 0) {
          console.error(migrateTag, JSON.stringify({ ok: false, category: 'DATABASE_NOT_EMPTY', table_count: tableCount }));
        } else {
          await migrate(pool);
          // Post-migration verification
          const c2 = await pool.getConnection();
          try {
            const [tables] = await c2.execute('SHOW TABLES');
            const tableNames = tables.map(r => Object.values(r)[0]).sort();
            const [migRows] = await c2.execute('SELECT name, sha256 FROM schema_migrations ORDER BY name');
            const [[cs]] = await c2.execute('SELECT revision, draft_revision_id, published_revision_id FROM content_state WHERE id=1');
            const [staffRows] = await c2.execute('SELECT COUNT(*) AS n FROM staff_members');
            const [annRows] = await c2.execute('SELECT COUNT(*) AS n FROM announcements');
            console.log(migrateTag, JSON.stringify({
              ok: true,
              tables: tableNames,
              migrations: migRows,
              content_state: { revision: Number(cs.revision), draft_revision_id: cs.draft_revision_id, published_revision_id: cs.published_revision_id },
              editorial_content: { staff_count: Number(staffRows[0].n), announcement_count: Number(annRows[0].n) },
            }));
          } finally { c2.release(); }
        }
      } catch (err) {
        const msg = String(err.message || err);
        const category =
          /checksum mismatch/i.test(msg) ? 'CHECKSUM_MISMATCH' :
          /lock/i.test(msg) ? 'LOCK_FAILED' :
          /HANDSHAKE|SSL|TLS/i.test(msg) ? 'TLS_ERROR' :
          /Access denied/i.test(msg) ? 'AUTH_FAILED' :
          /not configured/i.test(msg) ? 'DB_VARS_MISSING' :
          'MIGRATION_ERROR';
        console.error(migrateTag, JSON.stringify({ ok: false, category }));
      } finally {
        await repository.close().catch(() => {});
      }
    }
    // END TEMPORARY BOOTSTRAP
    const server = await createAppServer();
    server.on("error", (error) => {
      console.error(`Server failed: ${error.message}`);
      process.exit(1);
    });
    server.listen(port, "0.0.0.0", () =>
      console.log(`Production server listening on 0.0.0.0:${port}`),
    );
    for (const signal of ["SIGTERM", "SIGINT"])
      process.on(signal, () => {
        server.close(() => process.exit(0));
        setTimeout(() => process.exit(1), 10000).unref();
      });
  } catch (error) {
    console.error(
      `Cannot start production server: ${error.message}. Run npm run build first.`,
    );
    process.exit(1);
  }
}
