// Converts source screenshots in assets/previews/*.png into responsive WebP files (1200w + 640w).
import sharp from "sharp";
import { readdir } from "node:fs/promises";
import path from "node:path";

const src = path.resolve("assets/previews");
const dir = path.resolve("public/previews");
const files = (await readdir(src)).filter((f) => f.endsWith(".png"));
for (const f of files) {
  const base = path.join(dir, f.replace(/\.png$/, ""));
  for (const w of [1200, 640]) {
    await sharp(path.join(src, f)).resize({ width: w, withoutEnlargement: true }).webp({ quality: 74, effort: 6 }).toFile(`${base}-${w}.webp`);
  }
  console.log("optimized", f);
}
