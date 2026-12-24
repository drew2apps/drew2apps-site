// One plain page for each of the best-studied cheeses: /cheese/stilton/ and so on. Called by build.mjs.
// The rest don't get one, because we'd have nothing new to say about them (the rule is `page` in cheesebook.js).
import { C, BUGS, VERSUS, holds, bugSlug, overlap, num, esc, words, milks, landShort, ageText, apart, twins, testNote, pct, tasteOf, sizeOf } from "../../desk/js/cheesebook.js";
import { CAST, icon } from "../../desk/js/cheesecast.js";
import { PAPERS, SETS, COUNTRIES, KINDS } from "../../desk/js/cheesedata.js";

export const PAGED = C.filter((c) => c.page).sort((a, b) => a.name.localeCompare(b.name));
export const urlOf = (c) => `/cheese/${c.id}/`;
const pic = (c) => `/assets/cheese/${c.id}.jpg`, href = (d) => (d.startsWith("http") ? d : "https://doi.org/" + d), attr = (s) => esc(s).replace(/"/g, "&quot;");
const cap = (s) => s[0].toUpperCase() + s.slice(1), nameOf = ([k, loose]) => (loose ? CAST[k][0].split(" ")[0] : CAST[k][0]);

export const bugUrl = (k) => `/cheese/microbes/${bugSlug(k)}/`;
export const versusUrl = (v) => `/cheese/${v.slug}/`;
const crumbs = (site, name, url) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Drew's Desk", "/"], ["Cheese", "/cheese/"], [name, url]].map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: site + u })) })}</script>`;
const shell = ({ site, v, title, share, text, url, image, name, body }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${attr(text)}">
  <meta property="og:title" content="${attr(share)}">
  <meta property="og:description" content="${attr(text)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${site}${url}">
  <meta property="og:image" content="${site}${image}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${site}${url}">
  <meta name="theme-color" content="#4a1030">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/desk/desk-${v}.css">
  <link rel="stylesheet" href="/desk/css-${v}/cheesepage.css">
  ${crumbs(site, name, url)}
</head>
<body>
<a class="home" href="/"><span>Drew’s Desk</span></a>
<main>
  ${body}
</main>
</body>
</html>
`;
const bar = (n, share, k, link) => `<li><span>${link ? `<a href="${link}">${esc(n)}</a>` : esc(n)}</span><b>${pct(share)}</b><i style="width:${Math.max(0.8, share).toFixed(1)}%;background:${k ? CAST[k][3] : "#a3879a"}"></i></li>`;
const kindUrl = (k) => (BUGS.includes(k) ? bugUrl(k) : null);
const crowdBars = (c) => { const main = c.dna.list.filter((x) => x[1] >= 1).slice(0, 10), rest = 100 - main.reduce((s, x) => s + x[1], 0); return `<ol>${main.map(([n, s, k]) => bar(n, s, k, k && kindUrl(k))).join("")}${rest >= 1 ? bar("Everyone else", rest) : ""}</ol>`; };
const cite = `<li><a href="https://magliulo.github.io/metacheesedb">MetaCheeseDB</a>, for the DNA readings</li>`;

export function bugPage(k, { site, v }) {
  const name = CAST[k][0], l = holds(k), f = C.filter((c) => c.found === 2 && c.has.has(k) && !l.includes(c)), usual = C.filter((c) => c.found === 1 && c.has.has(k)).length, all = C.filter((c) => c.dna).length;
  // who turns up in the same cheeses more often than you'd expect
  const mates = BUGS.filter((o) => o !== k).map((o) => { const both = l.filter((c) => c.dna.by[o] >= 1).length; return [both / l.length / (holds(o).length / all), both, o]; }).filter((x) => x[1] > 2 && x[0] > 1.15).sort((a, b) => b[0] - a[0]).slice(0, 3);
  return shell({ site, v, url: bugUrl(k), name, image: `/assets/cheese/card-${bugSlug(k)}.jpg`, title: `Which cheeses have ${name} in them? Measured in ${l.length} | Drew's Desk`, share: `Which cheeses have ${name} in them?`, text: `${CAST[k][4]} DNA readings found it in ${l.length} of ${all} cheeses, most of all in ${l[0].name} (${pct(l[0].dna.by[k])}).`,
    body: `<header class="p-top p-bug"><div><h1>${esc(name)}</h1><p>${CAST[k][4]}</p><p class="p-made">DNA readings found it in ${l.length} of ${all} cheeses.</p>${l[0].dna.by[k] >= 14 ? `<p><a class="p-go" href="/cheese/#mix=${k}1">Pour some in the vat</a></p>` : ""}</div><div class="p-face">${icon(k)}</div></header>
  <section class="p-dna"><h2>Where there’s most of it</h2><ol>${l.slice(0, 15).map((c) => bar(c.name, c.dna.by[k], k, c.page && urlOf(c))).join("")}</ol><p>Each number is its share of the DNA that could be matched to a name in that cheese. Many cheeses were read from a single sample.</p>${l.length > 15 ? `<p>Also in ${l.slice(15).map((c) => `<a href="${urlOf(c)}">${esc(c.name)}</a>`).join(", ")}.</p>` : ""}</section>
  ${mates.length ? `<section class="p-who"><h2>Who it hangs around with</h2><p>These turn up alongside it more often than chance would have it.</p><ul>${mates.map(([, both, o]) => `<li>${icon(o)}<div><h3><a href="${bugUrl(o)}">${CAST[o][0]}</a></h3><p>In ${both} of the same ${l.length} cheeses. ${CAST[o][4]}</p></div></li>`).join("")}</ul></section>` : ""}
  ${f.length ? `<section class="p-near"><h2>Found in other studies</h2><p>${f.slice(0, 40).map((c) => (c.page ? `<a href="${urlOf(c)}">${esc(c.name)}</a>` : esc(c.name))).join(", ")}${f.length > 40 ? `, and ${f.length - 40} more` : ""}.${usual ? ` It’s also usual in the types that ${num(usual)} more cheeses belong to.` : ""}</p></section>` : ""}
  <section class="p-end"><h2>Where this comes from</h2><ul>${cite}</ul><p><a class="p-go" href="/cheese/">See all the cheeses</a></p></section>` });
}

export function versusPage(x, { site, v }) {
  const { a, b } = x, same = overlap(a, b), title = `${a.name} or ${b.name}?`, top = (c) => c.dna.list[0], fair = a.dna.part === b.dna.part;
  const list = (l) => (l.length ? l.join(", ") : "not listed"), rows = [["Milk", (c) => words(milks(c).join(", "))], ["From", landShort], ["Type", (c) => KINDS[c.kind]], ["Age", (c) => ageText(c) || "not listed"], ["Size", (c) => sizeOf(c) || "not listed"], ["Tastes", (c) => list(c.flavour)], ["Feels", (c) => list(c.texture)], ["Rind", (c) => c.rind || "not listed"]];
  return shell({ site, v, url: versusUrl(x), name: `${a.name} or ${b.name}`, image: `/assets/cheese/card-${x.slug}.jpg`, title: `${a.name} vs ${b.name}: what’s really different, down to the bacteria | Drew's Desk`, share: title, text: `${fair ? `By DNA, their crowds of bacteria are ${pct(same).replace("%", " percent")} the same. ` : ""}${a.name} is mostly ${top(a)[0]}, ${b.name} is mostly ${top(b)[0]}. See the milk, age, taste and tenants side by side.`,
    body: `<header class="p-top p-two"><h1>${esc(title)}</h1><div>${[a, b].map((c) => `<a href="${urlOf(c)}"><img src="${pic(c)}" width="800" height="600" alt="A drawing of ${attr(c.name)} with a piece cut out"><b>${esc(c.name)}</b></a><p>${esc(c.note || "")}</p>`).join("")}</div><p><a class="p-go" href="/cheese/#${a.id}+${b.id}">Compare them</a></p></header>
  <section class="p-dna p-pair"><h2>${fair ? `Their crowds are ${pct(same)} the same` : "Two crowds, by DNA"}</h2><div>${[a, b].map((c) => `<div><h3>${esc(c.name)}</h3>${crowdBars(c)}<p>${testNote(c)}</p></div>`).join("")}</div></section>
  <section class="p-who p-facts"><h2>Side by side</h2><table><thead><tr><td></td><th scope="col">${esc(a.name)}</th><th scope="col">${esc(b.name)}</th></tr></thead><tbody>${rows.map(([t, f]) => `<tr><th scope="row">${t}</th><td>${esc(f(a))}</td><td>${esc(f(b))}</td></tr>`).join("")}</tbody></table></section>
  <section class="p-end"><h2>Where this comes from</h2><ul>${cite}${[a, b].filter((c) => c.slug).map((c) => `<li><a href="https://www.cheese.com/${c.slug}/">${esc(c.name)} on cheese.com</a>, for the milk, place and taste</li>`).join("")}</ul><p><a class="p-go" href="/cheese/">See all the cheeses</a></p></section>` });
}

export function cheesePage(c, { site, v }) {
  const set = SETS[c.set], from = words(c.lands.map((l) => COUNTRIES[l]).slice(0, 3).join(", ")), milk = c.milk === 32 ? "no milk" : milks(c).length ? words(milks(c).join(", ")) + " milk" : "";
  const top = c.live.slice(0, 3).map(nameOf), title = `What lives in ${c.name}?`;
  const text = c.dna ? `${pct(c.dna.list[0][1]).replace("%", " percent")} of the DNA in ${c.name} is ${c.dna.list[0][0]}. See the rest of its crowd, and which cheeses have the closest one.` : `Scientists found ${words(top.join(", "))} in ${c.name}. See who they are and what they do there.`;
  const near = twins(c, 3), sets = apart(c), age = ageText(c);
  return shell({ site, v, url: urlOf(c), name: c.name, image: pic(c), title: `${c.name}: the bacteria living in it${c.dna ? ', measured by DNA' : ''} | Drew's Desk`, share: title, text,
    body: `<header class="p-top"><div><h1>${esc(title)}</h1><p class="p-made">${esc([c.name, milk && cap(milk), from].filter((x, i) => i && x).join(", "))}${age ? `. ${esc(age)}${/fresh/.test(age) ? "" : " old"}` : ""}.</p>${sizeOf(c) ? `<p>${esc(sizeOf(c))}.</p>` : ""}${c.note ? `<p>${esc(c.note)}</p>` : ""}<p><a class="p-go" href="/cheese/#${c.id}">Cut it open</a></p></div>
    <img src="${pic(c)}" width="800" height="600" alt="A drawing of ${attr(c.name)} with a piece cut out"></header>
  ${c.dna ? `<section class="p-dna"><h2>The crowd, by DNA</h2>${crowdBars(c)}<p>${testNote(c)} The shares are of the DNA that could be matched to a name.</p><p><a class="p-go" href="/cheese/#mix=${c.id}">Change this crowd</a> See which cheese it turns into.</p></section>` : ""}
  <section class="p-who"><h2>Who they are</h2><ul>${c.live.map((l) => `<li>${icon(l[0])}<div><h3>${kindUrl(l[0]) ? `<a href="${kindUrl(l[0])}">${nameOf(l)}</a>` : nameOf(l)}${c.dna?.by[l[0]] >= 1 ? ` <b>${pct(c.dna.by[l[0]])}</b>` : ""}</h3><p>${CAST[l[0]][4]}</p></div></li>`).join("")}</ul>${set[1] ? `<p>Also found: ${esc(set[1])}.</p>` : ""}</section>
  ${near.length ? `<section class="p-near"><h2>Closest crowds</h2><p>Of the ${C.filter((o) => o.dna).length} cheeses with DNA readings here, these have the most in common with ${esc(c.name)}.</p><div>${near.map(([s, o]) => `<a href="${urlOf(o)}"><img src="${pic(o)}" width="800" height="600" alt="" loading="lazy"><b>${esc(o.name)}</b><span>${pct(s)} the same</span></a>`).join("")}</div></section>` : ""}
  ${sets.length ? `<section class="p-apart"><h2>What sets it apart</h2><ul>${sets.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>` : ""}
  <section class="p-end"><h2>Where this comes from</h2><ul>${set[2].map((n) => `<li><a href="${href(PAPERS[n][0])}">${esc(PAPERS[n][1])}</a>, ${esc(PAPERS[n][2])}</li>`).join("")}${c.slug ? `<li><a href="https://www.cheese.com/${c.slug}/">${esc(c.name)} on cheese.com</a>, for the milk, place and taste</li>` : ""}</ul><p><a class="p-go" href="/cheese/">See all the cheeses</a></p></section>` });
}
