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
    // TEMPORARY BOOTSTRAP — controlled by MYSQL_IMPORT_ONCE secret.
    // Runs on every restart while the secret is present.
    // Safe to re-run: importSnapshot enforces expectedRevision:0 and
    // rejects on conflict after first successful import.
    // Remove this block and the secret after import is confirmed.
    if (process.env.MYSQL_IMPORT_ONCE === "true") {
      const importTag = '[import-once]';
      const repository = createMysqlRepository();
      try {
        const pool = repository.getPool();
        // Pre-flight checks
        const c = await pool.getConnection();
        let preflightOk = false;
        try {
          const [[dbRow]] = await c.execute('SELECT DATABASE() AS d');
          if (dbRow.d !== process.env.DB_NAME) {
            console.error(importTag, JSON.stringify({ ok: false, category: 'DB_NAME_MISMATCH' }));
          } else {
            const [[cs]] = await c.execute('SELECT revision, draft_revision_id, published_revision_id FROM content_state WHERE id=1');
            if (Number(cs.revision) !== 0 || cs.draft_revision_id !== null || cs.published_revision_id !== null) {
              console.error(importTag, JSON.stringify({ ok: false, category: 'WORKSPACE_NOT_EMPTY', revision: Number(cs.revision) }));
            } else {
              const [[{n: staffCount}]] = await c.execute('SELECT COUNT(*) AS n FROM staff_members');
              if (Number(staffCount) !== 0) {
                console.error(importTag, JSON.stringify({ ok: false, category: 'EDITORIAL_TABLES_NOT_EMPTY', staff_count: Number(staffCount) }));
              } else {
                // Verify TLS
                const [[{Value: cipher}]] = await c.execute("SHOW SESSION STATUS LIKE 'Ssl_cipher'");
                if (!cipher) {
                  console.error(importTag, JSON.stringify({ ok: false, category: 'TLS_NOT_ACTIVE' }));
                } else {
                  preflightOk = true;
                }
              }
            }
          }
        } finally { c.release(); }

        if (preflightOk) {
          // Load seed and strip migration_review (not a schema key; validateSnapshot rejects unknown keys)
          const { createRequire } = await import('node:module');
          const require = createRequire(import.meta.url);
          const rawSeed = require('./server/mysql/bundled-seed.json');
          // eslint-disable-next-line no-unused-vars
          const { migration_review: _mr, ...seedPayload } = rawSeed;

          // Run import — uses existing importSnapshot: asDraft + validateSnapshot + expectedRevision:0 guard
          await repository.importSnapshot(seedPayload, { actorId: 'michael-machi-initial-import' });

          // Post-import verification
          const c2 = await pool.getConnection();
          try {
            const [[cs2]] = await c2.execute('SELECT revision, draft_revision_id, published_revision_id FROM content_state WHERE id=1');
            const [[{n: catCount}]] = await c2.execute('SELECT COUNT(*) AS n FROM staff_categories');
            const [[{n: staffTotal}]] = await c2.execute('SELECT COUNT(*) AS n FROM staff_members');
            const [[{n: staffDraft}]] = await c2.execute("SELECT COUNT(*) AS n FROM staff_members WHERE status='draft'");
            const [[{n: staffArchived}]] = await c2.execute("SELECT COUNT(*) AS n FROM staff_members WHERE status='archived'");
            const [[{n: staffPublished}]] = await c2.execute("SELECT COUNT(*) AS n FROM staff_members WHERE status='published'");
            const [[{n: annCount}]] = await c2.execute('SELECT COUNT(*) AS n FROM announcements');
            const [[{n: annDraft}]] = await c2.execute("SELECT COUNT(*) AS n FROM announcements WHERE status='draft'");
            const [[{n: committeeCount}]] = await c2.execute('SELECT COUNT(*) AS n FROM committees');
            const [[{n: meetingCount}]] = await c2.execute('SELECT COUNT(*) AS n FROM meetings');
            const [[{n: meetingDraft}]] = await c2.execute("SELECT COUNT(*) AS n FROM meetings WHERE status='draft'");
            const [[{n: meetingArchived}]] = await c2.execute("SELECT COUNT(*) AS n FROM meetings WHERE status='archived'");
            const [[{n: docCount}]] = await c2.execute('SELECT COUNT(*) AS n FROM document_versions');
            const [[{n: unverifiedDocs}]] = await c2.execute("SELECT COUNT(*) AS n FROM document_versions WHERE verification_state='unverified'");
            const [[{n: uploadedDocs}]] = await c2.execute("SELECT COUNT(*) AS n FROM document_versions WHERE verification_state NOT IN ('unverified','not_uploaded')");
            const [revRows] = await c2.execute("SELECT id, action, actor_id FROM content_revisions ORDER BY id DESC LIMIT 1");
            console.log(importTag, JSON.stringify({
              ok: true,
              content_state: { revision: Number(cs2.revision), draft_revision_id: cs2.draft_revision_id, published_revision_id: cs2.published_revision_id },
              categories: Number(catCount),
              staff: { total: Number(staffTotal), draft: Number(staffDraft), archived: Number(staffArchived), published: Number(staffPublished) },
              announcements: { total: Number(annCount), draft: Number(annDraft) },
              committees: Number(committeeCount),
              meetings: { total: Number(meetingCount), draft: Number(meetingDraft), archived: Number(meetingArchived) },
              documents: { total: Number(docCount), unverified: Number(unverifiedDocs), reviewed_or_uploaded: Number(uploadedDocs) },
              last_revision: revRows[0] ? { id: revRows[0].id, action: revRows[0].action, actor_id: revRows[0].actor_id } : null,
            }));
          } finally { c2.release(); }
        }
      } catch (err) {
        const msg = String(err.message || err);
        const category =
          /revision.*conflict|CONFLICT|expectedRevision|409/i.test(msg) ? 'REVISION_CONFLICT_ALREADY_IMPORTED' :
          /INVALID_INPUT|validation/i.test(msg) ? 'VALIDATION_ERROR' :
          /HANDSHAKE|SSL|TLS/i.test(msg) ? 'TLS_ERROR' :
          /Access denied/i.test(msg) ? 'AUTH_FAILED' :
          /not configured/i.test(msg) ? 'DB_VARS_MISSING' :
          /lock/i.test(msg) ? 'LOCK_FAILED' :
          'IMPORT_ERROR';
        console.error(importTag, JSON.stringify({ ok: false, category }));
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
