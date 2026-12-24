// Draws assets/cheese/<id>.jpg for every cheese with a page, using the site's own 3D code in a browser.
// Also draws the link preview cards (card-*.jpg) for the microbe and head-to-head pages. Pass "cards" to redraw only those.
// Needs playwright-core and Chrome. Run after npm run build: CHROME=/usr/bin/google-chrome node content/cheese/pictures.mjs [id ...]
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { createRequire } from "node:module";
import { PAGED } from "./pages.mjs";
import { BUGS, VERSUS, bugSlug, holds } from "../../desk/js/cheesebook.js"; import { CAST, icon } from "../../desk/js/cheesecast.js";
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
const jpg = (id) => `data:image/jpeg;base64,${fs.readFileSync(path.join(OUT, id + ".jpg")).toString("base64")}`;
const cards = [...BUGS.map((k) => [bugSlug(k), `<div style="width:660px"><h1 style="font-size:78px">${CAST[k][0]}</h1><p>Measured in ${holds(k).length} cheeses. Which has the most?</p></div><div class="f">${icon(k)}</div>`]),
  ...VERSUS.map((v) => [v.slug, `<div class="two"><h1>${v.a.name} or ${v.b.name}?</h1><div><img src="${jpg(v.a.id)}"><img src="${jpg(v.b.id)}"></div></div>`])];
await p.setViewportSize({ width: 1200, height: 630 });
for (const [slug, html] of cards) {
  await p.evaluate(async (h) => { document.head.innerHTML = '<style>@font-face{font-family:M;src:url(/desk/fonts/modak.woff2)}@font-face{font-family:B;src:url(/desk/fonts/baloo.woff2);font-weight:400 800}body{margin:0;width:1200px;height:630px;box-sizing:border-box;padding:0 60px;display:flex;align-items:center;justify-content:space-between;background:#6b1b41;color:#fff3d6;font:700 38px/1.25 B}h1{font:400 84px/.95 M;color:#ffc914;margin:0;overflow-wrap:anywhere}p{margin:24px 0 0}.f svg{width:270px;height:270px;padding:55px;border-radius:50%;background:#fff3d6}.two{width:100%;text-align:center}.two h1{font-size:80px}.two img{width:480px}</style>'; document.body.innerHTML = h; await Promise.all([document.fonts.load('84px M'), document.fonts.load('700 38px B'), ...[...document.images].map((i) => i.decode())]); }, html);
  fs.writeFileSync(path.join(OUT, `card-${slug}.jpg`), await p.screenshot({ type: "jpeg", quality: 82 }));
}
console.log(`${list.length} pictures, ${cards.length} cards`); await b.close(); srv.close();
