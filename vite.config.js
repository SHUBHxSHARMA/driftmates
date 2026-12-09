import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { parsePhotoRequest, servePhoto } from "./api/servePhoto.js";

function photoDev() {
  return {
    name: "driftmates-photos",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const parsed = parsePhotoRequest(req.url || "");
        if (!parsed) return next();
        servePhoto(parsed.file, parsed.width, res);
      });
    },
  };
}

function resizedDev() {
  const root = path.resolve("public/r");
  return {
    name: "driftmates-resized",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = String(req.url || "").split("?")[0];
        if (!url.startsWith("/r/")) return next();
        let rel = url.slice("/r/".length);
        try {
          rel = decodeURIComponent(rel);
        } catch {
          return next();
        }
        if (!rel || rel.includes("..") || rel.includes("\\")) return next();
        const file = path.resolve(root, rel);
        if (!file.startsWith(root) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
        res.statusCode = 200;
        res.setHeader("Content-Type", "image/webp");
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        fs.createReadStream(file).pipe(res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), resizedDev(), photoDev()],
  server: {
    port: 5173,
    open: false,
    watch: {
      ignored: ["**/public/r/**", "**/destinations.pdf"],
    },
  },
});
