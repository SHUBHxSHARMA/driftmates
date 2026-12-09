import sharp from "sharp";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { journeys as published } from "../src/officialJourneys.js";

const root = "E:/Web development projects/Drift_mates/Destinations";
const outRoot = "E:/Web development projects/Drift_mates/public/journeys";

const slugByFolder = {
  "uttarakhand/munsyari": "munsiyari-johar",
  "uttarakhand/darma": "darma-panchachuli",
  "uttarakhand/adi kailash bike": "adi-kailash",
  "uttarakhand/adi kailash 4_4": "adi-kailash-car",
  "ladakh/umling la": "leh-ladakh-umling-la",
  "ladakh/turtuk": "turtuk-bike",
  "himachal/winter spiti": "winter-spiti",
  "himachal/summer spiti": "summer-spiti",
  "bhutan/tempo": "bhutan",
  nepal: "annapurna-base-camp",
  tawang: "tawang",
};

const destinationHeroes = {
  "africa/hero": "africa",
  "nepal/hero": "nepal",
  "tawang/hero": "arunachal",
  "ladakh/umling la/hero": "ladakh",
  "himachal/winter spiti/hero": "himachal",
  "uttarakhand/munsyari/hero": "uttarakhand",
};

function norm(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/monestry/g, "monastery")
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(the|a|an|and|of|with|to|via)\b/g, " ")
    .replace(/\d+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function dayNumber(name) {
  const match = String(name).match(/day\s*0*(\d+)/i);
  return match ? String(Number(match[1])) : "";
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else files.push(full);
  }
  return files;
}

async function encode(file, dest, width) {
  await mkdir(path.dirname(dest), { recursive: true });
  const info = await sharp(file, { failOn: "none" })
    .rotate()
    .resize({ width, withoutEnlargement: true, fit: "inside" })
    .webp({ quality: 80, effort: 4 })
    .toFile(dest);
  return info;
}

function pickRegion(fileName, regions) {
  const fileTokens = norm(fileName).split(" ").filter(Boolean);
  if (!fileTokens.length) return null;
  let best = null;
  for (const region of regions) {
    const titleTokens = new Set(norm(region.t).split(" ").filter(Boolean));
    const hits = fileTokens.filter((token) => titleTokens.has(token)).length;
    if (!hits) continue;
    const score = hits / fileTokens.length;
    if (score < 0.6) continue;
    if (!best || score > best.score || (score === best.score && region.t.length < best.region.t.length)) {
      best = { region, score };
    }
  }
  return best?.region || null;
}

const files = await walk(root);
const placePhotos = {};
const destinationPhotos = {};
const safariPhotos = {};
const missed = [];
const failed = [];

for (const file of files) {
  const rel = path.relative(root, file).replaceAll("\\", "/");
  const parts = rel.split("/");
  const folder = parts.slice(0, -1).join("/");
  const base = parts.at(-1);
  const kind = parts.at(-2)?.toLowerCase() || "";

  try {
    if (rel.startsWith("africa/") && kind !== "hero") {
      const title = base.replace(/\.[^.]+$/, "");
      const dest = path.join(outRoot, "africa", `${norm(title).replaceAll(" ", "-")}.webp`);
      await encode(file, dest, 1600);
      safariPhotos[title] = `/journeys/africa/${path.basename(dest)}`;
      continue;
    }

    if (destinationHeroes[folder] && kind === "hero") {
      const slug = destinationHeroes[folder];
      const dest = path.join(outRoot, "states", `${slug}.webp`);
      await encode(file, dest, 2000);
      destinationPhotos[slug] = `/journeys/states/${slug}.webp`;
      if (slugByFolder[folder.replace(/\/hero$/, "")] || slugByFolder[parts.slice(0, -2).join("/")]) {
        // hero is also a journey hero; fall through only when the parent is a journey folder
      } else {
        continue;
      }
    }

    const journeyFolder = parts.slice(0, kind === "hero" ? -1 : -1).join("/");
    const parent = parts.slice(0, -1).join("/");
    const journeyKey = Object.keys(slugByFolder).find((key) => parent === key || parent.startsWith(`${key}/`));
    if (!journeyKey) {
      if (!rel.startsWith("africa/") && !rel.startsWith("Sandakphu")) missed.push(rel);
      else if (rel.startsWith("Sandakphu")) missed.push(rel);
      continue;
    }
    const slug = slugByFolder[journeyKey];
    const journey = published.find((item) => item.slug === slug);
    const pack = placePhotos[slug] || (placePhotos[slug] = { image: "", days: {}, regions: {}, extraRegion: [] });
    const safe = norm(base).replaceAll(" ", "-") || "photo";

    if (kind === "hero") {
      const dest = path.join(outRoot, slug, "hero.webp");
      await encode(file, dest, 2000);
      pack.image = `/journeys/${slug}/hero.webp`;
      continue;
    }

    if (kind === "itinerary") {
      const number = dayNumber(base);
      if (!number) {
        missed.push(rel);
        continue;
      }
      const dest = path.join(outRoot, slug, `day-${number.padStart(2, "0")}.webp`);
      if (pack.days[number] && !/\(\d+\)/.test(base)) {
        await encode(file, dest, 1600);
        pack.days[number] = `/journeys/${slug}/day-${number.padStart(2, "0")}.webp`;
      } else if (!pack.days[number]) {
        await encode(file, dest, 1600);
        pack.days[number] = `/journeys/${slug}/day-${number.padStart(2, "0")}.webp`;
      }
      const known = new Set((journey?.days || []).map((day) => dayNumber(day.n)));
      if (!known.has(number)) missed.push(`${rel} (no day ${number} on ${slug})`);
      continue;
    }

    if (kind.includes("understanding")) {
      const region = pickRegion(base, journey?.region || []);
      const destName = `${safe}.webp`;
      const dest = path.join(outRoot, slug, destName);
      await encode(file, dest, 1600);
      const url = `/journeys/${slug}/${destName}`;
      if (region) pack.regions[region.t] = url;
      else {
        const title = base
          .replace(/\.[^.]+$/, "")
          .replace(/^\d+\.\s*/, "")
          .replace(/\s+/g, " ")
          .trim();
        pack.extraRegion.push({ t: title, img: url, d: "" });
        missed.push(`${rel} (no region card on ${slug}, kept as extra)`);
      }
      continue;
    }

    missed.push(rel);
  } catch (error) {
    failed.push(`${rel}: ${error.message}`);
  }
}

const body = `export const placePhotos = ${JSON.stringify(placePhotos, null, 2)};

export const destinationPhotos = ${JSON.stringify(destinationPhotos, null, 2)};

export const safariPhotos = ${JSON.stringify(safariPhotos, null, 2)};
`;
await writeFile("E:/Web development projects/Drift_mates/src/placePhotos.js", body);
console.log("journeys", Object.keys(placePhotos).join(", "));
console.log("states", JSON.stringify(destinationPhotos));
console.log("safaris", Object.keys(safariPhotos).length);
console.log("--- missed ---");
missed.forEach((line) => console.log(line));
console.log("--- failed ---");
failed.forEach((line) => console.log(line));
