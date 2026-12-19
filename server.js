// Zero-dependency local server: static files from public/ plus the same
// API handlers Vercel runs in production, so `npm start` is the demo.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import batchHandler from "./api/batch.js";
import claimHandler from "./api/claim.js";
import statusHandler from "./api/status.js";

const PORT = process.env.PORT || 4173;
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
const API = { "/api/batch": batchHandler, "/api/claim": claimHandler, "/api/status": statusHandler };

function adapt(req, res, body) {
  const url = new URL(req.url, "http://localhost");
  req.query = Object.fromEntries(url.searchParams);
  req.body = body;
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (obj) => {
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify(obj));
  };
  return url.pathname;
}

createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString();
  let body = {};
  if (raw) {
    try { body = JSON.parse(raw); } catch { /* handlers validate */ }
  }
  const pathname = adapt(req, res, body);

  if (API[pathname]) return API[pathname](req, res);

  const file = pathname === "/" ? "index.html" : pathname.slice(1);
  try {
    const content = await readFile(join("public", file));
    res.setHeader("content-type", TYPES[extname(file)] || "application/octet-stream");
    res.end(content);
  } catch {
    res.statusCode = 404;
    res.end("Not found");
  }
}).listen(PORT, () => console.log(`OrbitClaim demo: http://localhost:${PORT}`));
