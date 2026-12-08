import { constants } from "node:fs";
import { readFile, mkdir, copyFile, realpath } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";

const hash = (data) => createHash("sha256").update(data).digest("hex");
export async function restoreAssets(root = process.cwd()) {
  root = resolve(root);
  let manifest;
  try {
    manifest = JSON.parse(
      await readFile(resolve(root, "deploy-assets.json"), "utf8"),
    );
  } catch (error) {
    if (error.code === "ENOENT") return 0;
    throw error;
  }
  if (manifest.version !== 1 || !Array.isArray(manifest.duplicates))
    throw new Error("Invalid deployment asset manifest");
  const publicRoot = await realpath(resolve(root, "public"));
  const validate = (name) => {
    if (
      typeof name !== "string" ||
      !name.startsWith("public/") ||
      name.includes("\\") ||
      name.includes("\0") ||
      name.split("/").some((p) => p === ".." || p === ".")
    )
      throw new Error("Unsafe deployment asset path");
    const path = resolve(root, name);
    if (!path.startsWith(resolve(root, "public") + sep))
      throw new Error("Unsafe deployment asset path");
    return path;
  };
  let restored = 0;
  for (const entry of manifest.duplicates) {
    const source = validate(entry.source),
      target = validate(entry.path);
    if (!(await realpath(source)).startsWith(publicRoot + sep))
      throw new Error("Asset source outside public directory");
    const data = await readFile(source);
    if (hash(data) !== entry.sha256)
      throw new Error(`Deployment asset checksum mismatch: ${entry.source}`);
    try {
      if (hash(await readFile(target)) !== entry.sha256)
        throw new Error(
          `Refusing to overwrite a modified asset: ${entry.path}`,
        );
      continue;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    await mkdir(dirname(target), { recursive: true });
    const parent = await realpath(dirname(target));
    if (parent !== publicRoot && !parent.startsWith(publicRoot + sep))
      throw new Error("Asset destination outside public directory");
    await copyFile(source, target, constants.COPYFILE_EXCL);
    restored++;
  }
  return restored;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  console.log(
    `Deployment asset restoration complete (${await restoreAssets()} files restored).`,
  );
}
