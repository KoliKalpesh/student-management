// Student Management System - tiny server (no packages to install).
// Run:  node server.js     Then open http://localhost:3000
// All devices on the same Wi-Fi use the same data, saved in data.json next to this file.
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = process.env.PORT || 3000;
const FILE = path.join(__dirname, "data.json"), HTML = path.join(__dirname, "index.html");
let db = { v: 0, data: null };
try { db = JSON.parse(fs.readFileSync(FILE, "utf8")); } catch (e) {}
function persist() { const tmp = FILE + ".tmp"; fs.writeFileSync(tmp, JSON.stringify(db)); fs.renameSync(tmp, FILE); }

http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  if (u.pathname === "/api/data") {
    if (req.method === "GET") {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      if (u.searchParams.get("v") === String(db.v)) return res.end('{"same":true,"v":' + db.v + "}");
      return res.end(JSON.stringify({ v: db.v, data: db.data }));
    }
    if (req.method === "POST") {
      let b = "";
      req.on("data", c => { b += c; if (b.length > 50e6) req.destroy(); });
      req.on("end", () => {
        try { db.data = JSON.parse(b); db.v++; persist(); res.writeHead(200, { "Content-Type": "application/json" }); res.end('{"v":' + db.v + "}"); }
        catch (e) { res.writeHead(400); res.end("bad request"); }
      });
      return;
    }
  }
  if (u.pathname === "/" || u.pathname === "/index.html") {
    return fs.readFile(HTML, (e, d) => {
      if (e) { res.writeHead(500); return res.end("index.html must be in the same folder as server.js"); }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }); res.end(d);
    });
  }
  res.writeHead(404); res.end("Not found");
}).listen(PORT, "0.0.0.0", () => {
  console.log("Student Management System is running");
  console.log("  This computer:        http://localhost:" + PORT);
  for (const l of Object.values(os.networkInterfaces())) for (const a of l)
    if (a.family === "IPv4" && !a.internal) console.log("  Other devices (same Wi-Fi): http://" + a.address + ":" + PORT);
});
