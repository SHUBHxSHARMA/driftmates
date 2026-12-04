import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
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

export default defineConfig({
  plugins: [react(), photoDev()],
  server: {
    port: 5173,
    open: false,
  },
});
