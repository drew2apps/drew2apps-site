// Draws assets/cheese/<id>.jpg for every cheese with a page, using the site's own 3D code in a browser.
// Needs playwright-core and Chrome. Run after npm run build: CHROME=/usr/bin/google-chrome node content/cheese/pictures.mjs [id ...]
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { createRequire } from "node:module";
import { PAGED } from "./pages.mjs";
const { chromium } = createRequire(process.env.PLAYWRIGHT || import.meta.url)("playwright-core");
const ROOT = path.resolve(import.meta.dirname, "../.."), OUT = path.join(ROOT, "assets/cheese"), ids = process.argv.slice(2), list = PAGED.filter((c) => (ids.length ? ids.includes(c.id) : !fs.existsSync(path.join(OUT, c.id + ".jpg"))));
fs.mkdirSync(OUT, { recursive: true });
const srv = http.createServer((q, r) => { const p = path.join(ROOT, q.url.split("?")[0]); if (q.url === "/") { r.writeHead(200, { "content-type": "text/html" }); r.end('<script type="importmap">{"imports":{"three":"/desk/lib/three.module.js"}}</script>'); } else fs.readFile(p, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": p.endsWith(".js") ? "text/javascript" : "text/plain" }); r.end(b); }); }).listen(0);
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(); await p.goto(`http://localhost:${srv.address().port}/`);
for (const c of list) {
  const url = await p.evaluate(async (id) => {
    const { thumbs } = await import("/desk/js/cheesethumb.js"), { byId } = await import("/desk/js/cheesebook.js"); window.T ||= thumbs();
    const cv = document.createElement("canvas"); cv.width = 800; cv.height = 600; T.draw(cv, byId.get(id)); const o = document.createElement("canvas"); o.width = 800; o.height = 600; const g = o.getContext("2d"); g.fillStyle = "#6b1b41"; g.fillRect(0, 0, 800, 600); g.drawImage(cv, 0, 0); return o.toDataURL("image/jpeg", 0.84);
  }, c.id);
  fs.writeFileSync(path.join(OUT, c.id + ".jpg"), Buffer.from(url.split(",")[1], "base64"));
}
console.log(`${list.length} pictures`); await b.close(); srv.close();
