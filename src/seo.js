import { googleReviews } from "./data";

export const siteUrl = "https://driftmates.com";

export const sameAs = [
  "https://www.instagram.com/thedriftmates",
  "https://www.facebook.com/thedriftmates",
  "https://x.com/driftmates",
  "https://youtube.com/@thedriftmates",
  "https://www.linkedin.com/company/driftmates/",
  "https://www.tripadvisor.in/Attraction_Review-g1162516-d34865144-Reviews-Driftmates_Adventure-Haldwani_Nainital_District_Uttarakhand.html",
  googleReviews.href,
];

export function clip(text, max = 158) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trim()}…`;
}

export function absolute(path = "/") {
  if (!path || path === "/") return `${siteUrl}/`;
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function absoluteAsset(src) {
  if (!src) return "";
  if (/^https?:\/\//i.test(src)) return src;
  return `${siteUrl}${src.startsWith("/") ? src : `/${src}`}`;
}

export const organization = {
  "@type": "TravelAgency",
  "@id": `${siteUrl}/#organization`,
  name: "Driftmates",
  alternateName: "Driftmates Adventure",
  url: siteUrl,
  telephone: "+918273722456",
  email: "info@driftmates.com",
  image: "https://driftmates.com/photos/uploads/2026/02/IMG_7060-2048x1152.jpg",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Krishna Colony, Dahariya Road, near Government ITI",
    addressLocality: "Haldwani",
    addressRegion: "Uttarakhand",
    postalCode: "263139",
    addressCountry: "IN",
  },
  areaServed: ["Ladakh", "Uttarakhand", "Himachal Pradesh", "Bhutan", "Nepal", "Kenya", "Tanzania"],
  sameAs,
};

export function breadcrumb(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

export function journeyDescription(journey) {
  const parts = [journey.summary];
  if (journey.nights) parts.push(`${journey.nights}.`);
  if (journey.pickup) parts.push(`Pickup at ${journey.pickup}.`);
  if (Number.isFinite(journey.price)) {
    parts.push(`From ₹${Number(journey.price).toLocaleString("en-IN")} per person.`);
  } else {
    parts.push("Fare quoted by the desk.");
  }
  return clip(parts.filter(Boolean).join(" "));
}
