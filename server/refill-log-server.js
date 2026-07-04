/**
 * Refill purchase log server. Receives POST /api/refill-log with JSON body
 * and appends one line per request to a log file. New file every 15 minutes.
 *
 * Run: node server/refill-log-server.js
 * Logs go to: ./logs/refill-YYYY-MM-DD-HH-MM.log (e.g. refill-2025-01-15-14-00.log)
 *
 * Frontend: set VITE_REFILL_LOG_URL=http://localhost:3765/api/refill-log (or your host)
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.REFILL_LOG_PORT) || 3765;
const LOG_DIR = path.resolve(process.cwd(), "logs");

function getLogFilePath() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const h = String(d.getHours()).padStart(2, "0");
  const min = Math.floor(d.getMinutes() / 15) * 15;
  const minStr = String(min).padStart(2, "0");
  const name = `refill-${y}-${m}-${day}-${h}-${minStr}.log`;
  return path.join(LOG_DIR, name);
}

function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

function appendLog(payload) {
  ensureLogDir();
  const filePath = getLogFilePath();
  const line = `${payload.ts || new Date().toISOString()} [${payload.event || "unknown"}] ${JSON.stringify(payload)}\n`;
  fs.appendFileSync(filePath, line, "utf8");
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  if (req.method !== "POST" || req.url !== "/api/refill-log") {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
    return;
  }

  let body = "";
  req.on("data", (chunk) => (body += chunk));
  req.on("end", () => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
      const payload = JSON.parse(body || "{}");
      appendLog(payload);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true }));
    } catch (e) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: String(e.message) }));
    }
  });
});

server.listen(PORT, () => {
  console.log(`Refill log server: http://localhost:${PORT}/api/refill-log`);
  console.log(`Log directory: ${LOG_DIR}`);
  console.log(`New file every 15 minutes.`);
});
