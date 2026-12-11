import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve("public");
const widths = [320, 480, 800, 1200, 1600, 2400];
const force = process.argv.includes("--force");

function qualityFor(width) {
  if (width >= 1600) return 84;
  if (width >= 800) return 80;
  return 74;
}
const ext = /\.(jpe?g|png|webp)$/i;

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    if (dir === root && name === "r") continue;
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full, out);
    else if (ext.test(name)) out.push(full);
  }
  return out;
}

function needsBuild(file, targets) {
  const sourceTime = fs.statSync(file).mtimeMs;
  return targets.some((dest) => !fs.existsSync(dest) || fs.statSync(dest).mtimeMs < sourceTime);
}

async function buildOne(file) {
  const rel = path.relative(root, file).replaceAll("\\", "/");
  const webpRel = rel.replace(ext, ".webp");
  const targets = widths.map((width) => path.join(root, "r", `w${width}`, webpRel));
  if (!force && !needsBuild(file, targets)) return false;

  const input = await sharp(file, { failOn: "none", pages: 1, limitInputPixels: 40_000_000 })
    .rotate()
    .toBuffer();
  const meta = await sharp(input).metadata();
  const sourceWidth = meta.width || widths[widths.length - 1];

  await Promise.all(widths.map(async (width, index) => {
    const dest = targets[index];
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    await sharp(input)
      .resize({ width: Math.min(width, sourceWidth), withoutEnlargement: true })
      .webp({ quality: qualityFor(width), effort: 4 })
      .toFile(dest);
  }));
  return true;
}

const files = walk(root);
let built = 0;
const queue = files.slice();
async function worker() {
  while (queue.length) {
    const file = queue.shift();
    if (await buildOne(file)) built += 1;
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
console.log(`Image variants ready. Rebuilt ${built} of ${files.length}.`);
