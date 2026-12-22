import { destinations, journeys } from "./data";

const aliases = {
  uttarakhand: ["Uttarakhand", "Kumaon", "Garhwal"],
  himachal: ["Himachal", "Himachal Pradesh", "Spiti", "Kinnaur"],
  ladakh: ["Ladakh", "Leh"],
  bhutan: ["Bhutan"],
  arunachal: ["Arunachal", "Arunachal Pradesh", "Tawang"],
  nepal: ["Nepal", "Annapurna"],
  africa: ["Africa", "Kenya", "Tanzania", "Safari"],
};

const journeyAliases = {
  "munsiyari-johar": ["Munsyari", "Munsiyari"],
  "darma-panchachuli": ["Darma Valley", "Panchachuli"],
  "adi-kailash": ["Adi Kailash", "Om Parvat"],
  "adi-kailash-car": ["Adi Kailash", "Om Parvat"],
  "winter-spiti": ["Winter Spiti", "Spiti"],
  "summer-spiti": ["Spiti Valley", "Spiti"],
  "leh-ladakh-umling-la": ["Umling La", "Pangong", "Leh Ladakh"],
  "turtuk-bike": ["Turtuk", "Nubra"],
  bhutan: ["Kingdom of Bhutan"],
  "bhutan-bike": ["Bhutan bike"],
  tawang: ["Tawang", "Kaziranga"],
  "annapurna-base-camp": ["Annapurna Base Camp", "ABC"],
  "sandakphu-phalut": ["Sandakphu", "Phalut", "Singalila", "Darjeeling", "Sikkim"],
};

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function placesFromHighlight(line) {
  return String(line)
    .split(/,| and /)
    .map((part) => part.trim())
    .filter((part) => part.length > 1);
}

function entry(label, hint, href, terms, kind) {
  return { label, hint, href, kind, terms: [...new Set([label, ...terms].filter(Boolean))] };
}

const placeEntries = destinations.flatMap((destination) =>
  destination.highlights.flatMap(placesFromHighlight).map((place) =>
    entry(place, destination.name, `/destinations/${destination.slug}`, [place], "place"),
  ),
);

export const searchIndex = [
  ...destinations.map((destination) =>
    entry(
      destination.name,
      destination.region,
      `/destinations/${destination.slug}`,
      [destination.slug, destination.region, ...(aliases[destination.slug] || [])],
      "destination",
    ),
  ),
  entry("West Bengal", "Sandakphu–Phalut", "/journeys/sandakphu-phalut", [
    "West Bengal",
    "Sandakphu",
    "Phalut",
    "Darjeeling",
    "Sikkim",
  ], "destination"),
  ...placeEntries,
  ...journeys.map((journey) =>
    entry(
      journey.title,
      journey.destination,
      `/journeys/${journey.slug}`,
      [journey.destination, journey.place, ...(journeyAliases[journey.slug] || [])],
      "journey",
    ),
  ),
];

function scoreTerm(query, term) {
  const q = normalize(query);
  const t = normalize(term);
  if (!q || !t) return 0;
  if (t === q) return 100;
  if (t.startsWith(q)) return 92;
  const words = t.split(" ");
  if (words.some((word) => word.startsWith(q))) return 84;
  const initials = words.map((word) => word[0]).join("");
  if (q.length <= 3 && initials.startsWith(q)) return 76;
  if (q.length >= 3 && t.includes(q)) return 58;
  return 0;
}

export function searchDestinations(query, limit = 6) {
  const q = normalize(query);
  if (!q) return [];
  const kindOrder = { destination: 0, place: 1, journey: 2 };
  const ranked = searchIndex
    .map((item) => {
      const labelScore = scoreTerm(q, item.label);
      if (q.length < 3) return { item, score: labelScore };
      const termScore = Math.max(0, ...item.terms.map((term) => scoreTerm(q, term)));
      const hintScore = scoreTerm(q, item.hint);
      return { item, score: Math.max(labelScore, termScore, hintScore) };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) =>
      b.score - a.score
      || (kindOrder[a.item.kind] ?? 9) - (kindOrder[b.item.kind] ?? 9)
      || a.item.label.localeCompare(b.item.label),
    );

  const seen = new Set();
  const matches = [];
  for (const row of ranked) {
    const key = normalize(row.item.label);
    if (seen.has(key)) continue;
    seen.add(key);
    matches.push(row.item);
    if (matches.length >= limit) break;
  }
  return matches;
}

export function recommendedDestinations(limit = 4) {
  return destinations.slice(0, limit).map((destination) => ({
    label: destination.name,
    hint: destination.region,
    href: `/destinations/${destination.slug}`,
  }));
}
