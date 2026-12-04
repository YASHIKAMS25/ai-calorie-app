const http = require("node:http");
const path = require("node:path");
const fs = require("node:fs");
const { run: runOrchestrator } = require("./agents/orchestrator/plateOrchestrator");

const ROOT = __dirname;
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml" };
const isDotfilePath = (pathname) => pathname.split("/").some((segment) => segment.startsWith("."));

function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 32_000) { reject(new Error("Request body is too large.")); req.destroy(); }
    });
    req.on("end", () => {
      try { resolve(JSON.parse(body)); } catch { reject(new Error("Request body must be valid JSON.")); }
    });
    req.on("error", reject);
  });
}

function createServer({ orchestrate = runOrchestrator } = {}) {
  return http.createServer(async (req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname;
    if (pathname === "/api/usda/nutrition") {
      if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed." });
      try {
        const body = await readJson(req);
        const result = await orchestrate("analyze_food_data", { foodData: body });
        sendJson(res, 200, result);
      } catch (error) {
        const timedOut = error.name === "TimeoutError";
        sendJson(res, timedOut ? 504 : 502, { error: timedOut ? "USDA request timed out." : (error.message || "Nutrition lookup failed.") });
      }
      return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") return sendJson(res, 405, { error: "Method not allowed." });
    if (isDotfilePath(pathname)) return sendJson(res, 404, { error: "Not found." });
    let filePath;
    try { filePath = path.resolve(ROOT, `.${decodeURIComponent(pathname === "/" ? "/index.html" : pathname)}`); }
    catch { return sendJson(res, 400, { error: "Invalid path." }); }
    if (!filePath.startsWith(ROOT + path.sep) && filePath !== path.join(ROOT, "index.html")) return sendJson(res, 403, { error: "Forbidden." });
    fs.stat(filePath, (error, stat) => {
      if (error || !stat.isFile()) return sendJson(res, 404, { error: "Not found." });
      res.writeHead(200, { "content-type": MIME[path.extname(filePath)] || "application/octet-stream", "x-content-type-options": "nosniff" });
      if (req.method === "HEAD") return res.end();
      fs.createReadStream(filePath).pipe(res);
    });
  });
}

if (require.main === module) {
  require("dotenv").config({ path: path.join(__dirname, ".env") });
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, () => process.stdout.write(`Plate listening on port ${port}\n`));
}

module.exports = { createServer, isDotfilePath };
