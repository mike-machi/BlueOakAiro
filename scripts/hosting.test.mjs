import assert from "node:assert/strict";
import { test, before, after } from "node:test";
import {
  mkdtemp,
  mkdir,
  writeFile,
  readFile,
  rm,
  symlink,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { createAppServer } from "../server.mjs";
import { readPort } from "./port.mjs";
import { restoreAssets } from "./restore-assets.mjs";

let temp, server, base;
const pdf = Buffer.from("%PDF-1.7\nfixture document bytes\n%%EOF");
before(async () => {
  temp = await mkdtemp(join(tmpdir(), "blue-oak-hosting-"));
  const root = join(temp, "dist");
  await mkdir(join(root, "docs"), { recursive: true });
  await mkdir(join(root, "assets"), { recursive: true });
  await writeFile(
    join(root, "index.html"),
    "<!doctype html><div>Application</div>",
  );
  await writeFile(join(root, "docs", "test.pdf"), pdf);
  await writeFile(
    join(root, "assets", "worker.mjs"),
    "export const worker = true;",
  );
  await writeFile(join(root, ".env"), "MUST_NOT_BE_SERVED=1");
  await writeFile(join(temp, "outside.txt"), "private");
  await symlink(join(temp, "outside.txt"), join(root, "escape.txt"));
  server = await createAppServer({ root });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  if (server) {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
  if (temp) await rm(temp, { recursive: true, force: true });
});

test("PORT defaults, overrides, and invalid values", () => {
  assert.equal(readPort(3000, {}), 3000);
  assert.equal(readPort(5173, { PORT: "43127" }), 43127);
  for (const PORT of ["", "invalid", "0", "-1", "65536", "80.5"])
    assert.throws(() => readPort(3000, { PORT }), /PORT/);
});
test("SPA deep links preserve public and admin routes", async () => {
  for (const path of [
    "/",
    "/about/faculty-staff",
    "/admin",
    "/admin/meetings",
  ]) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /Application/);
  }
});
test("PDFs preserve bytes, MIME type and byte-range support", async () => {
  const response = await fetch(base + "/docs/test.pdf");
  assert.equal(response.headers.get("content-type"), "application/pdf");
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), pdf);
  const range = await fetch(base + "/docs/test.pdf", {
    headers: { Range: "bytes=0-3" },
  });
  assert.equal(range.status, 206);
  assert.equal(range.headers.get("content-range"), `bytes 0-3/${pdf.length}`);
  assert.equal(await range.text(), "%PDF");
});
test("suffix ranges and unsatisfiable ranges", async () => {
  const suffix = await fetch(base + "/docs/test.pdf", {
    headers: { Range: "bytes=-5" },
  });
  assert.equal(suffix.status, 206);
  assert.deepEqual(Buffer.from(await suffix.arrayBuffer()), pdf.subarray(-5));
  for (const Range of ["bytes=99999-", "bytes=9-2", "bytes=-0"]) {
    const bad = await fetch(base + "/docs/test.pdf", { headers: { Range } });
    assert.equal(bad.status, 416);
    assert.equal(bad.headers.get("content-range"), `bytes */${pdf.length}`);
  }
});
test("HEAD and conditional requests preserve HTTP semantics", async () => {
  const head = await fetch(base + "/docs/test.pdf", { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(Number(head.headers.get("content-length")), pdf.length);
  assert.equal(await head.text(), "");
  const cached = await fetch(base + "/docs/test.pdf", {
    headers: { "If-None-Match": head.headers.get("etag") },
  });
  assert.equal(cached.status, 304);
});
test("missing static files and APIs return 404, not SPA HTML", async () => {
  for (const path of [
    "/docs/missing.pdf",
    "/images/missing",
    "/assets/missing.js",
    "/api/users",
  ])
    assert.equal((await fetch(base + path)).status, 404);
});
test("source, dotfiles, symlink escapes and malformed URLs are not exposed", async () => {
  for (const path of [
    "/.env",
    "/server.mjs",
    "/package.json",
    "/escape.txt",
    "/..%2foutside.txt",
  ])
    assert.equal((await fetch(base + path)).status, 404);
  assert.equal((await fetch(base + "/%E0%A4%A")).status, 400);
  assert.equal((await fetch(base + "/%5csecret")).status, 400);
});
test("unsupported request methods are rejected and worker MIME is correct", async () => {
  const response = await fetch(base + "/", { method: "POST" });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET, HEAD");
  const worker = await fetch(base + "/assets/worker.mjs");
  assert.match(worker.headers.get("content-type"), /javascript/);
  assert.match(worker.headers.get("cache-control"), /immutable/);
});
test("asset restoration is byte-identical, idempotent and refuses modified files", async () => {
  const root = join(temp, "restore");
  await mkdir(join(root, "public"), { recursive: true });
  await writeFile(join(root, "public", "original.pdf"), pdf);
  const entry = {
    source: "public/original.pdf",
    path: "public/restored.pdf",
    sha256: createHash("sha256").update(pdf).digest("hex"),
  };
  await writeFile(
    join(root, "deploy-assets.json"),
    JSON.stringify({ version: 1, duplicates: [entry] }),
  );
  assert.equal(await restoreAssets(root), 1);
  assert.deepEqual(await readFile(join(root, entry.path)), pdf);
  assert.equal(await restoreAssets(root), 0);
  await writeFile(join(root, entry.path), "modified");
  await assert.rejects(() => restoreAssets(root), /Refusing to overwrite/);
});
test("asset restoration rejects traversal, source corruption and invalid manifests", async () => {
  const root = join(temp, "restore-invalid");
  await mkdir(join(root, "public"), { recursive: true });
  await writeFile(join(root, "public", "source.pdf"), pdf);
  const sha256 = createHash("sha256").update(pdf).digest("hex");
  for (const entry of [
    { source: "public/source.pdf", path: "public/../../outside.txt", sha256 },
    { source: "public/source.pdf", path: "public/copy.pdf", sha256: "wrong" },
  ]) {
    await writeFile(
      join(root, "deploy-assets.json"),
      JSON.stringify({ version: 1, duplicates: [entry] }),
    );
    await assert.rejects(() => restoreAssets(root));
  }
  await writeFile(join(root, "deploy-assets.json"), "{}");
  await assert.rejects(() => restoreAssets(root), /Invalid/);
});
