// Builds drew2apps.com into ./dist
//  1. copies the static files (everything except build files) into dist/
//  2. writes Drew's Desk: the home page and one page per idea (the code is in desk/)
//  3. writes /sitemap.xml and /robots.txt
//
// Run: npm run build   (Cloudflare Pages runs this on every push)
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(ROOT, "dist");
const SITE = "https://drew2apps.com";
const SKIP = new Set(["dist", "content", "functions", "node_modules", ".git", ".github", "build.mjs", "package.json", "package-lock.json", "README.md", "CLAUDE.md", ".gitignore", ".DS_Store"]);

// ---------- 1. static files ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const name of fs.readdirSync(ROOT)) {
  if (SKIP.has(name)) continue;
  fs.cpSync(path.join(ROOT, name), path.join(OUT, name), { recursive: true });
}

// Browsers keep the desk's code for hours, so it gets a new address whenever it changes: desk/js-<hash>/ and desk/desk-<hash>.css.
const desk = path.join(OUT, "desk"), hash = createHash("sha256");
for (const f of fs.readdirSync(path.join(desk, "js")).sort()) hash.update(f).update(fs.readFileSync(path.join(desk, "js", f)));
const V = hash.update(fs.readFileSync(path.join(desk, "desk.css"))).digest("hex").slice(0, 10);
fs.renameSync(path.join(desk, "js"), path.join(desk, `js-${V}`));
fs.renameSync(path.join(desk, "desk.css"), path.join(desk, `desk-${V}.css`));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------- 2. Drew's Desk ----------
// To add an idea: write desk/js/<page>.js, add it to PAGES in desk/js/main.js and to TOYS in desk/js/hub.js, then list it here.
const DOI = "https://doi.org/10.5281/zenodo.";
const IDEAS = [
  { page: "magic", url: "/magic-squares/", title: "Nine squares, one total", question: "Can nine squares make a magic square?", theme: "#ff7fb2",
    text: "Make every row, column and diagonal add up to the same number, using nine different square numbers. Nobody ever has, and nobody has proved you can't. Stack the squares as towers, try your own nine numbers, watch 304,191 possible ratios get tested down to 425, and play through the proof that rules one of them out.",
    links: [["https://aixiv.online/abs/2612.02330", "Paper: edge ratios"], ["https://aixiv.online/abs/2612.00004", "Paper: rational curves"], ["https://aixiv.online/abs/2612.02329", "Paper: genus one"], ["https://github.com/drew2apps/magic-square-of-squares-lean", "Code and proofs"]] },
  { page: "lens", url: "/gravity-lens/", title: "How many copies of one light can gravity make?", question: "How many copies of one light can gravity make?", theme: "#03282f",
    text: "Gravity bends light, so one galaxy can show up in the sky many times over. Drag the stars, watch the galaxy split, and slide through record layouts of up to 45 stars and 224 copies.",
    links: [[DOI + "25311584", "Read the paper"], ["https://github.com/drew2apps/maximal-shear-lenses", "Code and proofs"]] },
  { page: "saturn", url: "/saturn/", title: "Saturn won't give a straight answer", question: "Why won't Saturn give a straight answer?", theme: "#e8491d",
    text: "There are two good ways to ask what's inside Saturn, and they disagree. Tilt it, cut it open, move the weight around and see how far apart the answers are.",
    links: [[DOI + "25169166", "Read the paper"]] },
  { page: "wire", url: "/police-telegram/", title: "What did the police wire say?", question: "What did the police wire say?", theme: "#125c3c",
    text: "In May 1921 the IRA copied a coded police telegram in Tipperary and couldn't read it. Try the keywords, fold the alphabet in half, and send your own message in the same cipher.",
    links: [[DOI + "25100936", "Read the paper"], ["https://www.militaryarchives.ie/collections/online-collections/the-collins-papers", "The Collins Papers"]] },
];
const deskPage = ({ page, url, title, description, theme, plain }) => `<!doctype html>
<html lang="en" data-page="${page}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${SITE}${url}">
  <meta property="og:image" content="${SITE}/assets/og/${page}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${SITE}${url}">
  <meta name="theme-color" content="${theme}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/desk/fonts/bagel.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/desk/desk-${V}.css">
  <script type="importmap">{"imports":{"three":"/desk/lib/three.module.js"}}</script>
</head>
<body>
  <div id="app"><p class="wait">Clearing the desk…</p></div>
  <noscript><main class="plain">${plain}</main></noscript>
  <script type="module" src="/desk/js-${V}/main.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(OUT, "index.html"), deskPage({
  page: "table", url: "/", title: "Drew's Desk", theme: "#568391",
  description: "Magic squares, Saturn, gravity lenses and coded telegrams: the questions Drew Carlson is working on, as toys you can pick up and play with.",
  plain: `<h1>Drew's Desk</h1><ul>${IDEAS.map((i) => `<li><a href="${i.url}">${esc(i.question)}</a></li>`).join("")}</ul>`,
}));
for (const i of IDEAS) {
  fs.mkdirSync(path.join(OUT, i.url), { recursive: true });
  fs.writeFileSync(path.join(OUT, i.url, "index.html"), deskPage({
    ...i, title: `${i.title} | Drew's Desk`, description: i.text,
    plain: `<h1>${esc(i.title)}</h1><p>${esc(i.text)}</p><ul>${i.links.map(([u, t]) => `<li><a href="${u}">${esc(t)}</a></li>`).join("")}</ul><p><a href="/">Drew's Desk</a></p>`,
  }));
}

// ---------- 3. sitemap ----------
const pages = ["/", ...IDEAS.map((i) => i.url)];
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join("\n")}
</urlset>
`);
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`Built dist/ with the desk and ${IDEAS.length} idea pages.`);
