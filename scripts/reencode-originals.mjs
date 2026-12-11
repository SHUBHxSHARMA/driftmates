import sharp from "sharp";
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { journeys as published } from "../src/officialJourneys.js";
import { destinationPhotos, placePhotos } from "../src/placePhotos.js";

const root = path.resolve("Destinations");
const outRoot = path.resolve("public/journeys");
const skip = new Set([path.resolve("public/journeys/summer-spiti/hero.webp")]);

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

async function encode(file, dest) {
  const abs = path.resolve(dest);
  if (skip.has(abs)) return "skip";
  await mkdir(path.dirname(abs), { recursive: true });
  await sharp(file, { failOn: "none" })
    .rotate()
    .resize({ width: 2400, withoutEnlargement: true, fit: "inside" })
    .webp({ quality: 86, effort: 4 })
    .toFile(abs);
  return "ok";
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
    if (!best || score > best.score) best = { region, score };
  }
  return best?.region || null;
}

let done = 0;
let failed = 0;

async function one(file, dest) {
  try {
    const result = await encode(file, dest);
    if (result === "ok") done += 1;
  } catch (error) {
    failed += 1;
    console.log("fail", file, error.message);
  }
}

function publicFile(url) {
  return path.resolve("public", String(url).replace(/^\//, ""));
}

const files = await walk(root);
const seenDays = {};

for (const file of files) {
  const rel = path.relative(root, file).replaceAll("\\", "/");
  const parts = rel.split("/");
  const base = parts.at(-1);
  const kind = parts.at(-2)?.toLowerCase() || "";
  const parent = parts.slice(0, -1).join("/");

  if (rel.startsWith("africa/") && kind !== "hero") {
    await one(file, path.join(outRoot, "africa", `${norm(base).replaceAll(" ", "-")}.webp`));
    continue;
  }
  if (destinationHeroes[parent] && kind === "hero") {
    const state = destinationPhotos[destinationHeroes[parent]];
    await one(file, state ? publicFile(state) : path.join(outRoot, "states", `${destinationHeroes[parent]}.webp`));
  }

  const journeyKey = Object.keys(slugByFolder).find((key) => parent === key || parent.startsWith(`${key}/`));
  if (!journeyKey) continue;
  const slug = slugByFolder[journeyKey];
  const journey = published.find((item) => item.slug === slug);

  if (kind === "hero") {
    await one(file, path.join(outRoot, slug, "hero.webp"));
    continue;
  }
  if (kind === "itinerary") {
    const number = dayNumber(base);
    if (!number) continue;
    const key = `${slug}-${number}`;
    if (seenDays[key] && /\(\d+\)/.test(base)) continue;
    seenDays[key] = true;
    await one(file, path.join(outRoot, slug, `day-${number.padStart(2, "0")}.webp`));
    continue;
  }
  if (kind.includes("understanding")) {
    const region = pickRegion(base, journey?.region || []);
    const fromPack = region && placePhotos[slug]?.regions?.[region.t];
    const dest = fromPack
      ? publicFile(fromPack)
      : path.join(outRoot, slug, `${norm(base).replaceAll(" ", "-")}.webp`);
    await one(file, dest);
  }
}

const bike = placePhotos["bhutan-bike"];
if (bike) {
  await one(path.resolve("bhutan/bike/hero/Hero.jpg"), publicFile(bike.image));
  for (const file of await walk(path.resolve("bhutan/bike"))) {
    const base = path.basename(file);
    const kind = path.basename(path.dirname(file)).toLowerCase();
    if (kind === "itinerary") {
      const number = dayNumber(base);
      if (number && bike.days?.[number]) await one(file, publicFile(bike.days[number]));
    } else if (kind.includes("understanding")) {
      const region = pickRegion(base, published.find((item) => item.slug === "bhutan-bike")?.region || []);
      if (region && bike.regions?.[region.t]) await one(file, publicFile(bike.regions[region.t]));
    }
  }
}

const sandakphu = path.resolve("Destinations/Sandakphu trek");
await one(path.join(sandakphu, "hero/Sandakphu Trek.jpg"), path.join(outRoot, "sandakphu-phalut/hero.webp"));
for (const [name, dest] of [
  ["itinerary/Day 1 Drive from NJP to Sepi.jpg", "day-01.webp"],
  ["itinerary/Day 2 Trek from Sepi to Samanden via Ramam.jpg", "day-02.webp"],
  ["itinerary/Day 3 Trek from Samanden to Phalut via Gorkhey.jpg", "day-03.webp"],
  ["itinerary/Day 4 Trek from Phalut to Thokum.jpg", "day-04.webp"],
  ["itinerary/Day 5 Trek from Thokum To Aal.jpg", "day-05.webp"],
  ["itinerary/Day 6 Trek from Aal To Timburey via Sandakphu.jpg", "day-06.webp"],
  ["itinerary/Day 7 Timburey to Srikhola and drive to NJP Via Sepi.jpg", "day-07.webp"],
  ["UNDERSTANDING THE REGION/Sandakphu.jpg", "sandakphu.webp"],
  ["UNDERSTANDING THE REGION/Samanden and Gorkhey.jpg", "samanden-gorkhey.webp"],
  ["UNDERSTANDING THE REGION/Phalut.jpg", "phalut.webp"],
  ["UNDERSTANDING THE REGION/RedPanda The Singalila NationalPark.jpg", "singalila.webp"],
]) {
  await one(path.join(sandakphu, name), path.join(outRoot, "sandakphu-phalut", dest));
}

const pairs = [
  ["home page/hero/Driftmates Adventure.jpg", "public/home/hero.webp"],
  ["home page/hero/Help is never far..jpg", "public/home/help-is-never-far.webp"],
  ["inspiration & planning/More from the desk/Panchachuli_Peaks from munsyari png.png", "public/inspiration/desk-panchachuli.webp"],
  ["inspiration & planning/field gallery/peaks from munsyari 2.jpg", "public/inspiration/gallery-peaks-munsyari.webp"],
  ["inspiration & planning/field gallery/khaliya trek.jpg", "public/inspiration/gallery-khaliya.webp"],
  ["inspiration & planning/field gallery/darma valley.jpg", "public/inspiration/gallery-darma.webp"],
  ["inspiration & planning/field gallery/Vyas valley.jpg", "public/inspiration/gallery-vyas.webp"],
  ["inspiration & planning/field gallery/Om parwat (1) (1).jpg", "public/inspiration/gallery-om-parvat.webp"],
  ["inspiration & planning/field gallery/birthi 11.jpg", "public/inspiration/gallery-birthi.webp"],
  ["inspiration & planning/field gallery/stone balancing.jpg", "public/inspiration/gallery-cairn.webp"],
  ["inspiration & planning/field gallery/brahmakamal2.jpg", "public/inspiration/gallery-brahmakamal.webp"],
  ["inspiration & planning/field gallery/llocal lady 2.jpg", "public/inspiration/gallery-local.webp"],
  ["inspiration & planning/field gallery/Monal.jpg", "public/inspiration/gallery-monal.webp"],
  ["inspiration & planning/field gallery/Musk_Deer.jpg", "public/inspiration/gallery-musk-deer.webp"],
  ["inspiration & planning/field gallery/kilji pheseant.jpg", "public/inspiration/gallery-kalij.webp"],
  ["inspiration & planning/why these three/munsyari.jpg", "public/inspiration/why-munsyari.webp"],
  ["inspiration & planning/why these three/adi kailash.jpg", "public/inspiration/why-adi-kailash.webp"],
  ["inspiration & planning/why these three/darma valley.jpg", "public/inspiration/why-darma.webp"],
  ["inspiration & planning/for 2027/munsyari johar.jpg", "public/inspiration/for-2027-munsyari.webp"],
  ["inspiration & planning/for 2027/adi kailash.jpg", "public/inspiration/for-2027-adi-kailash.webp"],
  ["inspiration & planning/Seasonal articles/spiti.jpg", "public/inspiration/season-spiti-valley.webp"],
  ["inspiration & planning/Seasonal articles/spiti (1).jpg", "public/inspiration/season-spiti-monastery.webp"],
  ["bhutan/bike/hero/Hero.jpg", "public/journeys/bhutan-bike/hero.webp"],
  ["bhutan/tempo/hero/Hero.jpg", "public/journeys/bhutan/hero.webp"],
];

for (const [src, dest] of [
  ["munsyari seasons/spring.jpg", "munsiyari-johar/season-spring.webp"],
  ["munsyari seasons/monsoon.jpg", "munsiyari-johar/season-monsoon.webp"],
  ["munsyari seasons/Autumn.jpg", "munsiyari-johar/season-autumn.webp"],
  ["munsyari seasons/Winter.jpg", "munsiyari-johar/season-winter.webp"],
  ["darma seasons/monsoon.jpg", "darma-panchachuli/season-monsoon.webp"],
  ["darma seasons/autumn.jpg", "darma-panchachuli/season-autumn.webp"],
  ["darma seasons/winter.jpg", "darma-panchachuli/season-winter.webp"],
  ["tawang seasons/autumn.jpg", "tawang/season-autumn.webp"],
  ["tawang seasons/Monsoon.jpg", "tawang/season-monsoon.webp"],
  ["tawang seasons/Winter.jpg", "tawang/season-winter.webp"],
  ["nepal seasons/spring.jpg", "annapurna-base-camp/season-spring.webp"],
  ["nepal seasons/monsoon.jpg", "annapurna-base-camp/season-monsoon.webp"],
  ["nepal seasons/autumn.jpg", "annapurna-base-camp/season-autumn.webp"],
  ["nepal seasons/winter.jpg", "annapurna-base-camp/season-winter.webp"],
  ["ladakh umligla seasons/April -May.jpg", "leh-ladakh-umling-la/season-early.webp"],
  ["ladakh umligla seasons/June august.jpg", "leh-ladakh-umling-la/season-summer.webp"],
  ["ladakh umligla seasons/September.jpg", "leh-ladakh-umling-la/season-autumn.webp"],
  ["ladakh turtuk seasons/April -May.jpg", "turtuk-bike/season-spring.webp"],
  ["ladakh turtuk seasons/June august.jpg", "turtuk-bike/season-summer.webp"],
  ["ladakh turtuk seasons/September.jpg", "turtuk-bike/season-autumn.webp"],
]) {
  pairs.push([src, path.join("public/journeys", dest)]);
}

for (const [file, id] of [["Autumn.jpg", "autumn"], ["Monsoon.jpg", "monsoon"], ["winter.jpg", "winter"]]) {
  pairs.push([`adikailash bike seasons/${file}`, `public/journeys/adi-kailash/season-${id}.webp`]);
  pairs.push([`adikailash bike seasons/${file}`, `public/journeys/adi-kailash-car/season-${id}.webp`]);
}
for (const [file, id] of [["spring.jpg", "spring"], ["Monsoon.jpg", "monsoon"], ["autumn.jpg", "autumn"], ["winter.jpg", "winter"]]) {
  pairs.push([`bhutan/Seasons/${file}`, `public/journeys/bhutan/season-${id}.webp`]);
  pairs.push([`bhutan/Seasons/${file}`, `public/journeys/bhutan-bike/season-${id}.webp`]);
}

for (const [src, dest] of pairs) {
  if (!src || !dest) continue;
  await one(path.resolve(src), path.resolve(dest));
}

console.log(`reencoded ${done}, failed ${failed}`);
