import { parsePhotoRequest, servePhoto } from "./servePhoto.js";

export default function handler(req, res) {
  const parsed = parsePhotoRequest(`/photos/${String(req.query.file || "")}`);
  if (!parsed?.file) {
    res.statusCode = 400;
    res.end("Bad path");
    return;
  }
  servePhoto(parsed.file, Number(req.query.w) || parsed.width, res);
}
