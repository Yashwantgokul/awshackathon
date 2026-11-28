#!/usr/bin/env node
/**
 * Image pipeline: source PNGs in assets/ -> responsive WebP in public/img/.
 *
 *   assets/screens/<name>.png  ->  public/img/s-<name>-{390,600,828}.webp   (phone screens)
 *   assets/<name>.png          ->  public/img/<name>-{480,800,1200}.webp     (art and photos)
 *
 * Also writes src/content/images.json with each image's size and, for screens,
 * the colour of the top row so the phone frame's status bar can match it.
 */
import { readdir, stat, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public/img");
await mkdir(out, { recursive: true });

const jobs = [
  { dir: "assets/screens", prefix: "s-", widths: [390, 600, 828] },
  { dir: "assets", prefix: "", widths: [480, 800, 1200] },
];

const manifest = {};
let total = 0;
for (const job of jobs) {
  const dir = path.join(root, job.dir);
  for (const f of (await readdir(dir)).filter((f) => /\.png$/i.test(f))) {
    const name = job.prefix + f.replace(/\.png$/i, "");
    const input = path.join(dir, f);
    const meta = await sharp(input).metadata();
    const entry = { w: meta.width, h: meta.height, widths: job.widths.filter((w) => w <= meta.width) };
    if (!entry.widths.length) entry.widths = [meta.width];
    if (job.prefix === "s-") {
      const { data } = await sharp(input).extract({ left: 0, top: 0, width: meta.width, height: 4 }).resize(1, 1).raw().toBuffer({ resolveWithObject: true });
      entry.top = `#${[...data.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    }
    manifest[name] = entry;
    const mtime = (await stat(input)).mtimeMs;
    for (const w of entry.widths) {
      const dest = path.join(out, `${name}-${w}.webp`);
      const fresh = await stat(dest).then((s) => s.mtimeMs > mtime).catch(() => false);
      if (!fresh) {
        await sharp(input)
          .resize({ width: w, withoutEnlargement: true })
          .webp({ quality: w <= 480 ? 74 : 80, effort: 6, alphaQuality: 90, smartSubsample: true })
          .toFile(dest);
      }
      total += (await stat(dest)).size;
    }
  }
}
await writeFile(path.join(root, "src/content/images.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`images: ${Object.keys(manifest).length} sources, ${(total / 1024).toFixed(0)} KB of WebP`);
