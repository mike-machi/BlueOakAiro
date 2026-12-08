// Dependency-free ZIP exporter. Duplicate assets are restored byte-for-byte before building.
import {
  readdir,
  readFile,
  mkdir,
  open,
  rename,
  rm,
  stat,
} from "node:fs/promises";
import { createHash } from "node:crypto";
import { deflateRawSync } from "node:zlib";
import { resolve, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { restoreAssets } from "./restore-assets.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = resolve(
  root,
  process.argv[2] || "artifacts/blue-oak-hosting.zip",
);
const temp = output + ".tmp";
const excluded = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  "artifacts",
  ".cache",
  ".vite",
  ".turbo",
  ".next",
  ".svelte-kit",
  ".parcel-cache",
  "coverage",
  "__pycache__",
  "user-uploads",
  "workspace",
  "sandbox",
  ".codesandbox",
  ".devcontainer",
]);
const excludeFile = (name) =>
  (/^\.env(?:$|\.)/.test(name) &&
    !/^\.env\.(example|sample|template)$/.test(name)) ||
  /\.(zip|tsbuildinfo|log|pyc|pem|key|p12|pfx)$/.test(name) ||
  [".envrc", ".npmrc", ".DS_Store"].includes(name) ||
  name.startsWith(".npmrc.");
const files = [];
async function walk(dir) {
  for (const entry of (await readdir(dir, { withFileTypes: true })).sort(
    (a, b) => a.name.localeCompare(b.name, "en"),
  )) {
    const path = resolve(dir, entry.name),
      name = relative(root, path).split(sep).join("/");
    if (
      path === output ||
      path === temp ||
      name === "deploy-assets.json" ||
      name === "docs/photo-review" ||
      entry.isSymbolicLink()
    )
      continue;
    if (entry.isDirectory()) {
      if (!excluded.has(entry.name)) await walk(path);
    } else if (entry.isFile() && !excludeFile(entry.name))
      files.push({ path, name });
  }
}
await restoreAssets(root);
await walk(root);
const table = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
const crc32 = (data) => {
  let crc = 0xffffffff;
  for (const b of data) crc = table[(crc ^ b) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
};
await mkdir(dirname(output), { recursive: true });
const file = await open(temp, "w");
const central = [],
  hashes = new Map(),
  duplicates = [];
let offset = 0;
async function add(name, data) {
  const filename = Buffer.from(name),
    compressed = deflateRawSync(data, { level: 9 });
  const crc = crc32(data),
    header = Buffer.alloc(30);
  header.writeUInt32LE(0x04034b50, 0);
  header.writeUInt16LE(20, 4);
  header.writeUInt16LE(0x800, 6);
  header.writeUInt16LE(8, 8);
  header.writeUInt16LE(0x21, 12);
  header.writeUInt32LE(crc, 14);
  header.writeUInt32LE(compressed.length, 18);
  header.writeUInt32LE(data.length, 22);
  header.writeUInt16LE(filename.length, 26);
  const directory = Buffer.alloc(46);
  directory.writeUInt32LE(0x02014b50, 0);
  directory.writeUInt16LE(0x314, 4);
  directory.writeUInt16LE(20, 6);
  directory.writeUInt16LE(0x800, 8);
  directory.writeUInt16LE(8, 10);
  directory.writeUInt16LE(0x21, 14);
  directory.writeUInt32LE(crc, 16);
  directory.writeUInt32LE(compressed.length, 20);
  directory.writeUInt32LE(data.length, 24);
  directory.writeUInt16LE(filename.length, 28);
  directory.writeUInt32LE((0o100644 * 65536) >>> 0, 38);
  directory.writeUInt32LE(offset, 42);
  central.push(Buffer.concat([directory, filename]));
  await file.writeFile(header);
  await file.writeFile(filename);
  await file.writeFile(compressed);
  offset += header.length + filename.length + compressed.length;
}
try {
  for (const entry of files) {
    const data = await readFile(entry.path);
    if (entry.name.startsWith("public/")) {
      const sha256 = createHash("sha256").update(data).digest("hex");
      if (hashes.has(sha256)) {
        duplicates.push({
          path: entry.name,
          source: hashes.get(sha256),
          sha256,
        });
        continue;
      }
      hashes.set(sha256, entry.name);
    }
    await add(entry.name, data);
  }
  // Never copy local npm credentials into a deployment. The platform needs only this public registry setting.
  await add(".npmrc", Buffer.from("registry=https://registry.npmjs.org/\n"));
  await add(
    "deploy-assets.json",
    Buffer.from(JSON.stringify({ version: 1, duplicates }, null, 2) + "\n"),
  );
  const directory = Buffer.concat(central),
    end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(central.length, 8);
  end.writeUInt16LE(central.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  await file.writeFile(directory);
  await file.writeFile(end);
  await file.close();
  const bytes = (await stat(temp)).size;
  if (bytes >= 100_000_000)
    throw new Error(`Archive exceeds the strict 100 MB limit: ${bytes} bytes`);
  await rename(temp, output);
  console.log(
    `Created ${relative(root, output)}: ${bytes} bytes (${(bytes / 1_000_000).toFixed(2)} MB); ${duplicates.length} duplicate asset paths restored automatically at build time.`,
  );
} catch (error) {
  await file.close().catch(() => {});
  await rm(temp, { force: true });
  throw error;
}
