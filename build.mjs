// Builds drew2apps.com into ./dist
//  1. copies the static files (everything except build files) into dist/
//  2. writes Drew's Desk: the home page and one page per idea (the code is in desk/)
//  3. writes /sitemap.xml and /robots.txt
//
// Run: npm run build   (Cloudflare Pages runs this on every push)
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { GISTS, SEARCH_TITLES } from "./gists.mjs";
import { PAPERS } from "./papers.mjs";
import { PAGED, cheesePage, urlOf, bugPage, bugUrl, versusPage, versusUrl } from "./content/cheese/pages.mjs";
import { CAST } from "./desk/js/cheesecast.js";
import { BUGS, VERSUS } from "./desk/js/cheesebook.js";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(ROOT, "dist");
const SITE = "https://drew2apps.com";
const SKIP = new Set(["dist", "content", "functions", "node_modules", ".git", ".github", "build.mjs", "gists.mjs", "papers.mjs", "package.json", "package-lock.json", "README.md", "CLAUDE.md", ".gitignore", ".DS_Store"]);

// ---------- 1. static files ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const name of fs.readdirSync(ROOT)) {
  if (SKIP.has(name)) continue;
  fs.cpSync(path.join(ROOT, name), path.join(OUT, name), { recursive: true });
}

// Browsers keep the desk's code for hours, so it gets a new address whenever it changes: desk/js-<hash>/ and desk/desk-<hash>.css.
const desk = path.join(OUT, "desk"), hash = createHash("sha256");
for (const d of ["js", "css"]) for (const f of fs.readdirSync(path.join(desk, d)).sort()) hash.update(f).update(fs.readFileSync(path.join(desk, d, f)));
const V = hash.update(fs.readFileSync(path.join(desk, "desk.css"))).digest("hex").slice(0, 10);
for (const d of ["js", "css"]) fs.renameSync(path.join(desk, d), path.join(desk, `${d}-${V}`));
fs.renameSync(path.join(desk, "desk.css"), path.join(desk, `desk-${V}.css`));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------- 2. Drew's Desk ----------
// To add an idea: write desk/js/<page>.js, add it to PAGES in desk/js/main.js and to TOYS in desk/js/hub.js, then list it here.
const DOI = "https://doi.org/10.5281/zenodo.";
const IDEAS = [
  { page: "magic", url: "/magic-squares/", title: "Nine squares, one total", question: "Can nine squares make a magic square?", theme: "#ff7fb2",
    text: "Make every row, column and diagonal add up to the same number, using nine different square numbers. Nobody ever has, and nobody has proved you can't. Stack the squares as towers, try your own nine numbers, watch 304,191 possible ratios get tested down to 425, and play through the proof that rules one of them out.",
    links: [["https://aixiv.online/abs/2612.02330", "Paper: edge ratios"], ["https://aixiv.online/abs/2612.00004", "Paper: rational curves"], ["https://aixiv.online/abs/2612.02329", "Paper: genus one"], ["https://github.com/drew2apps/magic-square-of-squares-lean", "Code and proofs"]] },
  { page: "shell", url: "/knotted-shell/", title: "Can a seashell grow into a knot?", question: "Can a seashell grow into a knot?", theme: "#1b1a1f",
    text: "A shell gets wider as it grows. Widen too fast and it can't get around itself to tie a knot. Turn the dial on a real knotted shell until it jams, then find the straight line hiding inside it. After that, pour a knot out of icing.",
    links: [[DOI + "25583270", "Read the shell paper"], ["https://github.com/drew2apps/knotted-cones", "Shell code and proofs"], [DOI + "25586624", "Read the pouring paper"], ["https://github.com/drew2apps/pouring-knots", "Pouring code and proofs"]] },
  { page: "box", url: "/perfect-box/", title: "Is there a perfect box?", question: "Is there a perfect box?", theme: "#8fd0f5",
    text: "A perfect box would have whole-number edges, whole-number diagonals on every side, and a whole-number diagonal through the middle. Nobody has ever found one. Build your own out of sticks that only come in whole lengths, then see which floors have been ruled out at every height.",
    links: [["https://github.com/drew2apps/perfect-cuboid-census", "Code and results"], ["https://arxiv.org/abs/2604.28072", "Peschmann's paper"]] },
  { page: "lens", url: "/gravity-lens/", title: "How many copies of one light can gravity make?", question: "How many copies of one light can gravity make?", theme: "#03282f",
    text: "Gravity bends light, so one galaxy can show up in the sky many times over. Drag the stars, watch the galaxy split, and slide through record layouts of up to 45 stars and 224 copies.",
    links: [[DOI + "25311584", "Read the paper"], ["https://github.com/drew2apps/maximal-shear-lenses", "Code and proofs"]] },
  { page: "dwarf", url: "/hidden-star/", title: "What bent the light in October 2018?", question: "What bent the light in October 2018?", theme: "#1729c8",
    text: "In October 2018 something dark passed in front of a star and bent its light. The Gaia spacecraft saw it. Slide through the days, then work through the suspects until only one is left.",
    links: [[DOI + "25200271", "Read the paper"]] },
  { page: "saturn", url: "/saturn/", title: "Saturn won't give a straight answer", question: "Why won't Saturn give a straight answer?", theme: "#e8491d",
    text: "There are two good ways to ask what's inside Saturn, and they disagree. Tilt it, cut it open, move the weight around and see how far apart the answers are.",
    links: [[DOI + "25169166", "Read the paper"]] },
  { page: "seal", url: "/code-198/", title: "Who was code 198?", question: "Who was code 198?", theme: "#cbbaf4",
    text: "In 1721 two brothers in the Habsburg service wrote to each other in numbers. The published key said 198 was the Prince. Break the seal, hold a candle to the page and read the pencil notes that say otherwise.",
    links: [[DOI + "25199787", "Read the paper"], ["https://de-crypt.org/decrypt-web/RecordsView/5026", "See one of the letters"]] },
  { page: "agent", url: "/agent-13/", title: "Which books did Agent 13 use?", question: "Which books did Agent 13 use?", theme: "#14264d",
    text: "General James Wilkinson was a paid Spanish spy, and his secret letters were keyed to dictionaries nobody could name. Look up his numbers in all three books, including the one Drew Carlson found by guessing fifteen words in advance.",
    links: [[DOI + "25540854", "Read the paper"], ["https://books.google.com/books?id=-ounMLoVgd4C", "Open Scott's dictionary"]] },
  { page: "disk", url: "/cipher-wheel/", title: "How did Japan's cabinet hide its telegrams?", question: "How did Japan's cabinet hide its telegrams?", theme: "#e8321f",
    text: "In the 1890s Japan's cabinet coded its telegrams with two rings of letters running in opposite directions. Turn the wheel until a real telegram to the prime minister reads, then send your own name through it.",
    links: [[DOI + "25199166", "Read the paper"], ["https://ndl.go.jp/modern/e/column/02.html", "See the real wheel"]] },
  { page: "ledger", url: "/war-ledgers/", title: "What was in the War Department ledgers?", question: "What was in the War Department ledgers?", theme: "#dfeaf5",
    text: "Lincoln's telegraph office copied its coded telegrams into ledgers. 951 of them aren't in the printed records of the Civil War. Pull a few from the piles, swap out the code words and read the War Department's private business.",
    links: [[DOI + "25199729", "Get the list"], ["https://hdl.huntington.org/digital/collection/p16003coll11", "See the ledgers"]] },
  { page: "wire", url: "/police-telegram/", title: "What did the police wire say?", question: "What did the police wire say?", theme: "#125c3c",
    text: "In May 1921 the IRA copied a coded police telegram in Tipperary and couldn't read it. Try the keywords, fold the alphabet in half, and send your own message in the same cipher.",
    links: [[DOI + "25100936", "Read the paper"], ["https://www.militaryarchives.ie/collections/online-collections/the-collins-papers", "The Collins Papers"]] },
  { page: "bowl", url: "/beggars-poem/", title: "Why is a beggar's poem in a cipher book?", question: "Why is a beggar's poem in a cipher book?", theme: "#12a79f",
    text: "A cipher casebook from fourteenth-century Cairo hides a beggar's lament under swapped letters and street slang. Drop coins in his bowl and peel the layers off one at a time.",
    links: [[DOI + "25199585", "Read the paper"], ["https://openn.library.upenn.edu/Data/0001/html/ljs51.html", "See the manuscript"]] },
  { page: "ruler", url: "/lord-lyons/", title: "What did the consul tell Lord Lyons?", question: "What did the consul tell Lord Lyons?", theme: "#bfe6dc",
    text: "In 1861 the British consul in Charleston wrote to Lord Lyons in groups of four letters. Slide his code book along like a ruler, watch the words fall into place, and decide what he was really asking for.",
    links: [[DOI + "25311463", "Read the paper"]] },
  { page: "cable", url: "/one-cable/", title: "Can you rebuild a code from one cable?", question: "Can you rebuild a code from one cable?", theme: "#6a22b8",
    text: "In 1866 the French army in Mexico cabled Napoleon III in numbers, and an American clerk copied all 85 of them. Match the four numbers that repeat to the French words that repeat, and watch the rest of the code fall into place.",
    links: [[DOI + "25224729", "Read the paper"]] },
  { page: "cheese", url: "/cheese/", title: "What's living in your cheese?", question: "What's living in your cheese?", theme: "#4a1030",
    text: "Nearly every cheese is a crowd of bacteria, yeasts and moulds. Pick from 1,965 cheeses, see who lives in each one, then change the crowd and find out which cheese it turns into.",
    links: [["https://doi.org/10.1016/j.cell.2014.05.041", "Read the rind study"], ["https://www.cheese.com", "cheese.com"]] },
];
// The short answer below the toy. It is in the page itself, for readers and for crawlers that don't run the toy.
const gist = ({ page, links }) => {
  if (!GISTS[page]) return "";
  const [q, text, facts] = GISTS[page];
  return `
  <section class="gist" aria-labelledby="gist"><h2 id="gist">${esc(q)}</h2><div>${text.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
    <div><dl>${facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl><ul>${links.filter(([u]) => !PAPERS.some((p) => p.url === u)).map(([u, t]) => `<li><a href="${u}">${esc(t)}</a></li>`).join("")}${PAPERS.filter((p) => p.toy === page).map((p) => `<li><a href="/papers/${p.slug}/">Abstract and PDF: ${esc(p.title)}</a></li>`).join("")}</ul></div></section>`;
};
const deskPage = ({ page, url, title, description, theme, plain, links }) => `<!doctype html>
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
  <link rel="stylesheet" href="/desk/desk-${V}.css">${fs.existsSync(path.join(ROOT, "desk", "css", `${page}.css`)) ? `
  <link rel="stylesheet" href="/desk/css-${V}/${page}.css">` : ""}
  <script type="importmap">{"imports":{"three":"/desk/lib/three.module.js"}}</script>
</head>
<body>
  <div id="app"><p class="wait">Clearing the desk…</p>${page === "table" ? `<div class="unseen">${plain}</div>` : ""}</div>
${gist({ page, links })}
  <noscript><main class="plain">${plain}</main></noscript>
  <script type="module" src="/desk/js-${V}/main.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(OUT, "index.html"), deskPage({
  page: "table", url: "/", title: "Drew's Desk", theme: "#568391",
  description: "Magic squares, Saturn, gravity lenses and coded telegrams: the questions Drew Carlson is working on, as toys you can pick up and play with.",
  plain: `<h1>Drew's Desk</h1><ul>${IDEAS.map((i) => `<li><a href="${i.url}">${esc(i.question)}</a></li>`).join("")}<li><a href="/papers/">Papers</a></li></ul>`,
}));
for (const i of IDEAS) {
  fs.mkdirSync(path.join(OUT, i.url), { recursive: true });
  fs.writeFileSync(path.join(OUT, i.url, "index.html"), deskPage({
    ...i, title: `${SEARCH_TITLES[i.page] ?? i.title} | Drew's Desk`, description: i.text,
    plain: `<h1>${esc(i.title)}</h1><p>${esc(i.text)}</p><ul>${i.links.map(([u, t]) => `<li><a href="${u}">${esc(t)}</a></li>`).join("")}</ul>${i.page === "cheese" ? `<ul>${PAGED.map((c) => `<li><a href="${urlOf(c)}">${c.name}</a></li>`).join("")}${BUGS.map((k) => `<li><a href="${bugUrl(k)}">${CAST[k][0]}</a></li>`).join("")}${VERSUS.map((x) => `<li><a href="${versusUrl(x)}">${x.a.name} or ${x.b.name}</a></li>`).join("")}</ul>` : ""}<p><a href="/">Drew's Desk</a></p>`,
  }));
}

// the best-studied cheeses get a page each
for (const c of PAGED) {
  if (!fs.existsSync(path.join(ROOT, "assets/cheese", c.id + ".jpg"))) throw new Error(`No picture of ${c.id}: run content/cheese/pictures.mjs`);
  fs.mkdirSync(path.join(OUT, urlOf(c)), { recursive: true });
  fs.writeFileSync(path.join(OUT, urlOf(c), "index.html"), cheesePage(c, { site: SITE, v: V }));
}

// so do the microbes measured in enough cheeses, and the pairs people look up
const MORE = [...BUGS.map((k) => [bugUrl(k), bugPage(k, { site: SITE, v: V })]), ...VERSUS.map((x) => [versusUrl(x), versusPage(x, { site: SITE, v: V })])];
for (const [url, html] of MORE) { fs.mkdirSync(path.join(OUT, url), { recursive: true }); fs.writeFileSync(path.join(OUT, url, "index.html"), html); }

// ---------- papers ----------
// One plain page per paper, with the tags Google Scholar reads (scholar.google.com/intl/en/scholar/inclusion.html). The PDF sits in the same folder.
const ME = { "@type": "Person", name: "Drew Carlson", url: SITE + "/", sameAs: ["https://orcid.org/0009-0002-2198-2181", "https://github.com/drew2apps"] };
const paperPage = (url, title, description, head, main) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${SITE}${url}">
  <meta name="theme-color" content="#568391">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/desk/desk-${V}.css">
${head}</head>
<body class="paper"><a class="home" href="/"><span>Drew’s Desk</span></a>
<main>${main}</main>
</body>
</html>
`;
const plainText = (h) => h.replace(/<\/(p|li|ul)>/g, " ").replace(/<[^>]+>/g, "").replace(/ {2,}/g, " ").trim().replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const nice = (d) => new Date(d.replace(/\//g, "-") + "T00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
for (const p of PAPERS) {
  const url = `/papers/${p.slug}/`, pdf = `${SITE}${url}${p.slug}.pdf`, toy = IDEAS.find((i) => i.page === p.toy);
  const data = { "@context": "https://schema.org", "@type": "ScholarlyArticle", headline: p.title, author: ME, datePublished: p.date.replace(/\//g, "-"), abstract: plainText(p.abstract), keywords: p.keywords, url: SITE + url, sameAs: p.url, license: p.license || "https://creativecommons.org/licenses/by/4.0/", encoding: { "@type": "MediaObject", contentUrl: pdf, encodingFormat: "application/pdf" } };
  const head = [["citation_title", p.title], ["citation_author", "Carlson, Drew"], ["citation_publication_date", p.date], ["citation_pdf_url", pdf], ...(p.doi && !p.shared ? [["citation_doi", p.doi]] : [])].map(([n, c]) => `  <meta name="${n}" content="${esc(c)}">\n`).join("") + `  <script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>\n`;
  const text = plainText(p.abstract), cut = text.slice(0, 155).replace(/\s+\S*$/, "") + "…";
  fs.writeFileSync(path.join(OUT, url, "index.html"), paperPage(url, `${p.title} | Drew Carlson`, cut, head, `<h1>${esc(p.title)}</h1><p class="by">Drew Carlson, ${nice(p.date)}</p><h2>${p.heading || "Abstract"}</h2>${p.abstract.startsWith("<p>") ? p.abstract : `<p>${p.abstract}</p>`}
<p class="get"><a href="${p.slug}.pdf">Read the PDF</a>${p.supplement ? `<a href="${p.supplement}">Supplement</a>` : ""}<a href="${p.url}">${p.doi ? "Zenodo record" : "aiXiv record"}</a>${p.code ? `<a href="${p.code}">Code and proofs</a>` : ""}${toy ? `<a href="${toy.url}">Play with the idea</a>` : ""}</p>
<h2>Cite this paper</h2><p>Drew Carlson, “${esc(p.title)}”, 2026. <a href="${p.url}">${p.doi ? "https://doi.org/" + p.doi : p.url}</a></p><p><a href="/papers/">All papers</a></p>`));
}
fs.writeFileSync(path.join(OUT, "papers", "index.html"), paperPage("/papers/", "Papers by Drew Carlson | Drew's Desk", "Papers by Drew Carlson on magic squares of squares, knots, gravitational lenses, Saturn, reaction networks and historical ciphers, with abstracts and PDFs.", "", `<h1>Papers</h1><ul>${[...PAPERS].sort((a, b) => b.date.localeCompare(a.date)).map((p) => `<li><a href="/papers/${p.slug}/">${esc(p.title)}</a><span>${nice(p.date)}</span></li>`).join("")}</ul>`));

// ---------- 3. sitemap ----------
const pages = ["/", ...IDEAS.map((i) => i.url), "/papers/", ...PAPERS.map((p) => `/papers/${p.slug}/`), ...PAGED.map(urlOf), ...MORE.map((m) => m[0])];
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join("\n")}
</urlset>
`);
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`Built dist/ with the desk and ${IDEAS.length} idea pages and ${PAGED.length} cheeses, ${BUGS.length} microbes and ${VERSUS.length} pairs.`);
