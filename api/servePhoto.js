import https from "node:https";
import sharp from "sharp";

const ORIGIN = "145.79.213.49";
export const PHOTO_WIDTHS = [480, 800, 1200, 1600];

export function snapWidth(value) {
  const width = Number(value);
  if (!Number.isFinite(width) || width <= 0) return 0;
  return PHOTO_WIDTHS.reduce((best, item) => (
    Math.abs(item - width) < Math.abs(best - width) ? item : best
  ));
}

export function parsePhotoRequest(url) {
  const path = String(url || "").split("?")[0];
  if (!path.startsWith("/photos/")) return null;
  let rest = path.slice("/photos/".length);
  try {
    rest = decodeURIComponent(rest);
  } catch {
    return null;
  }
  const sized = rest.match(/^w(\d+)\/(.+)$/);
  if (sized) return { width: Number(sized[1]), file: sized[2] };
  return { width: 0, file: rest };
}

function imageType(headerType, head) {
  const declared = String(headerType).split(";")[0].trim().toLowerCase();
  if (declared.startsWith("image/")) return declared;
  if (!head || head.length < 12) return "";
  if (head[0] === 0xff && head[1] === 0xd8) return "image/jpeg";
  if (head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47) return "image/png";
  if (head.toString("ascii", 0, 4) === "GIF8") return "image/gif";
  if (head.toString("ascii", 0, 4) === "RIFF" && head.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (head.toString("ascii", 4, 8) === "ftyp") {
    const brand = head.toString("ascii", 8, 12);
    if (brand === "avif" || brand === "avis") return "image/avif";
  }
  return "";
}

function safeFile(file) {
  return Boolean(file) && !file.includes("..") && !file.startsWith("/") && !file.includes("\\");
}

function readBody(origin) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    origin.on("data", (chunk) => chunks.push(chunk));
    origin.on("end", () => resolve(Buffer.concat(chunks)));
    origin.on("error", reject);
  });
}

export function servePhoto(file, requestedWidth, res) {
  if (!safeFile(file)) {
    res.statusCode = 400;
    res.end("Bad path");
    return;
  }

  const width = snapWidth(requestedWidth);
  const filePath = `/wp-content/${file.split("/").map((part) => encodeURIComponent(part)).join("/")}`;
  const upstream = https.request(
    {
      host: ORIGIN,
      servername: "driftmates.com",
      method: "GET",
      path: filePath,
      headers: {
        host: "driftmates.com",
        "user-agent": "Driftmates",
      },
    },
    (origin) => {
      if (origin.statusCode !== 200) {
        res.statusCode = 404;
        res.end("Image not found");
        origin.resume();
        return;
      }
      readBody(origin).then(async (body) => {
        const type = imageType(origin.headers["content-type"] || "", body);
        if (!type) {
          res.statusCode = 404;
          res.end("Image not found");
          return;
        }
        if (!width) {
          res.statusCode = 200;
          res.setHeader("Content-Type", type);
          res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
          res.end(body);
          return;
        }
        try {
          const out = await sharp(body, { failOn: "none", pages: 1, limitInputPixels: 40_000_000 })
            .rotate()
            .resize({ width, withoutEnlargement: true, fit: "inside" })
            .webp({ quality: 68, effort: 4 })
            .toBuffer();
          res.statusCode = 200;
          res.setHeader("Content-Type", "image/webp");
          res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
          res.setHeader("Content-Length", out.length);
          res.end(out);
        } catch {
          res.statusCode = 404;
          res.end("Image not found");
        }
      }).catch(() => {
        if (!res.headersSent) {
          res.statusCode = 502;
          res.end("Image unavailable");
        }
      });
    }
  );

  upstream.setTimeout(15000, () => {
    upstream.destroy();
    if (!res.headersSent) {
      res.statusCode = 504;
      res.end("Image timed out");
    }
  });
  upstream.on("error", () => {
    if (!res.headersSent) {
      res.statusCode = 502;
      res.end("Image unavailable");
    }
  });
  upstream.end();
}
