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
    // TEMPORARY PROBE — remove after results are copied
    (async () => {
      const probeTag = '[db-probe]';
      let probePool;
      try {
        const { mysqlOptions } = await import('./server/mysql/connection.mjs');
        const mysql = (await import('mysql2/promise')).default;
        const opts = mysqlOptions({ ...process.env, MYSQL_TLS: 'required', MYSQL_POOL_LIMIT: '1' });
        probePool = mysql.createPool(opts);
        const c = await Promise.race([probePool.getConnection(), new Promise((_,r)=>setTimeout(()=>r(new Error('probe_connect_timeout')),10000))]);
        try {
          await c.execute('SELECT 1');
          const [[vrow]] = await c.execute('SELECT VERSION() AS v, DATABASE() AS d');
          const [[{Value: cipher}]] = await c.execute("SHOW SESSION STATUS LIKE 'Ssl_cipher'");
          const [tables] = await c.execute('SHOW TABLES');
          const tableNames = tables.map(r => Object.values(r)[0]);
          const dbMatch = vrow.d === process.env.DB_NAME;
          console.log(probeTag, JSON.stringify({ ok: true, version: vrow.v, db_name_match: dbMatch, tls_cipher: cipher || '(none)', tables: tableNames }));
        } finally { c.release(); }
      } catch (err) {
        const msg = String(err.message || err);
        const category =
          /HANDSHAKE|SSL|certificate|TLS|tls/i.test(msg) ? 'TLS_HANDSHAKE_FAILED' :
          /ECONNREFUSED/.test(msg) ? 'CONNECTION_REFUSED' :
          /ENOTFOUND|ETIMEDOUT|timeout/i.test(msg) ? 'HOST_UNREACHABLE_OR_TIMEOUT' :
          /Access denied/i.test(msg) ? 'AUTH_FAILED' :
          /not configured/.test(msg) ? 'DB_VARS_MISSING' :
          'UNKNOWN_ERROR';
        console.log(probeTag, JSON.stringify({ ok: false, category }));
      } finally {
        if (probePool) await probePool.end().catch(() => {});
      }
    })();
    // END TEMPORARY PROBE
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
