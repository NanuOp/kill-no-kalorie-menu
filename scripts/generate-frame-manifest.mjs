import { readdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(process.cwd(), "public", "sequences");
const FRAME_EXT = /\.(webp|png|jpe?g)$/i;
const PREFER_WEBP = /\.webp$/i;

const naturalSort = (a, b) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });

/** Prefer WebP when both raster and WebP exist for the same frame stem. */
function pickFrames(files) {
  const sorted = files.filter((f) => FRAME_EXT.test(f)).sort(naturalSort);
  const webpStems = new Set(
    sorted.filter((f) => PREFER_WEBP.test(f)).map((f) => f.replace(/\.webp$/i, ""))
  );
  return sorted.filter((f) => {
    if (PREFER_WEBP.test(f)) return true;
    const stem = f.replace(/\.(png|jpe?g)$/i, "");
    return !webpStems.has(stem);
  });
}

async function writeManifest(dirPath, label) {
  const files = pickFrames(await readdir(dirPath));
  if (files.length === 0) return;
  const manifest = { frames: files, count: files.length };
  await writeFile(join(dirPath, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(`[frames] ${label}: ${files.length} frame(s)`);
}

async function main() {
  if (!existsSync(ROOT)) {
    console.log("[frames] no public/sequences directory; nothing to do");
    return;
  }

  const entries = await readdir(ROOT, { withFileTypes: true });
  const dirs = entries.filter((e) => e.isDirectory());

  if (dirs.length === 0) {
    console.log("[frames] no sequence folders found under public/sequences");
    return;
  }

  for (const dir of dirs) {
    await writeManifest(join(ROOT, dir.name), dir.name);
  }

  const pizzaLanding = join(process.cwd(), "public", "Pizza Landing");
  if (existsSync(pizzaLanding)) {
    await writeManifest(pizzaLanding, "Pizza Landing");
  }
}

main().catch((err) => {
  console.error("[frames] failed to generate manifest", err);
  process.exit(1);
});
