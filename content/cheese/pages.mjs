// One plain page for each of the best-studied cheeses: /cheese/stilton/ and so on. Called by build.mjs.
// The rest don't get one, because we'd have nothing new to say about them (the rule is `page` in cheesebook.js).
import { C, esc, words, milks, landShort, ageText, apart, twins, testNote, pct, tasteOf } from "../../desk/js/cheesebook.js";
import { CAST, icon } from "../../desk/js/cheesecast.js";
import { PAPERS, SETS, COUNTRIES } from "../../desk/js/cheesedata.js";

export const PAGED = C.filter((c) => c.page).sort((a, b) => a.name.localeCompare(b.name));
export const urlOf = (c) => `/cheese/${c.id}/`;
const pic = (c) => `/assets/cheese/${c.id}.jpg`, href = (d) => (d.startsWith("http") ? d : "https://doi.org/" + d), attr = (s) => esc(s).replace(/"/g, "&quot;");
const cap = (s) => s[0].toUpperCase() + s.slice(1), nameOf = ([k, loose]) => (loose ? CAST[k][0].split(" ")[0] : CAST[k][0]);

export function cheesePage(c, { site, v }) {
  const set = SETS[c.set], from = words(c.lands.map((l) => COUNTRIES[l]).slice(0, 3).join(", ")), milk = c.milk === 32 ? "no milk" : milks(c).length ? words(milks(c).join(", ")) + " milk" : "";
  const top = c.live.slice(0, 3).map(nameOf), title = `What lives in ${c.name}?`;
  const text = c.dna ? `${pct(c.dna.list[0][1]).replace("%", " percent")} of the DNA in ${c.name} is ${c.dna.list[0][0]}. See the rest of its crowd, and which cheeses have the closest one.` : `Scientists found ${words(top.join(", "))} in ${c.name}. See who they are and what they do there.`;
  const main = c.dna ? c.dna.list.filter((x) => x[1] >= 1).slice(0, 10) : [], rest = c.dna ? 100 - main.reduce((s, x) => s + x[1], 0) : 0, near = twins(c, 3), sets = apart(c), age = ageText(c);
  const bar = (n, share, k) => `<li><span>${esc(n)}</span><b>${pct(share)}</b><i style="width:${Math.max(0.8, share).toFixed(1)}%;background:${k ? CAST[k][3] : "#a3879a"}"></i></li>`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} | Drew's Desk</title>
  <meta name="description" content="${attr(text)}">
  <meta property="og:title" content="${attr(title)}">
  <meta property="og:description" content="${attr(text)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${site}${urlOf(c)}">
  <meta property="og:image" content="${site}${pic(c)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${site}${urlOf(c)}">
  <meta name="theme-color" content="#4a1030">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/desk/desk-${v}.css">
  <link rel="stylesheet" href="/desk/css-${v}/cheesepage.css">
</head>
<body>
<a class="home" href="/"><span>Drew’s Desk</span></a>
<main>
  <header class="p-top"><div><h1>${esc(title)}</h1><p class="p-made">${esc([c.name, milk && cap(milk), from].filter((x, i) => i && x).join(", "))}${age ? `. ${esc(age)}${/fresh/.test(age) ? "" : " old"}` : ""}.</p>${c.note ? `<p>${esc(c.note)}</p>` : ""}<p><a class="p-go" href="/cheese/#${c.id}">Cut it open in 3D</a></p></div>
    <img src="${pic(c)}" width="800" height="600" alt="A drawing of ${attr(c.name)} with a piece cut out"></header>
  ${c.dna ? `<section class="p-dna"><h2>The crowd, by DNA</h2><ol>${main.map(([n, s, k]) => bar(n, s, k)).join("")}${rest >= 1 ? bar("Everyone else", rest) : ""}</ol><p>${testNote(c)} The shares are of the DNA that could be matched to a name.</p><p><a class="p-go" href="/cheese/#mix=${c.id}">Change this crowd</a> See which cheese it turns into.</p></section>` : ""}
  <section class="p-who"><h2>Who they are</h2><ul>${c.live.map((l) => `<li>${icon(l[0])}<div><h3>${nameOf(l)}${c.dna?.by[l[0]] >= 1 ? ` <b>${pct(c.dna.by[l[0]])}</b>` : ""}</h3><p>${CAST[l[0]][4]}</p></div></li>`).join("")}</ul>${set[1] ? `<p>Also found: ${esc(set[1])}.</p>` : ""}</section>
  ${near.length ? `<section class="p-near"><h2>Closest crowds</h2><p>Of the ${C.filter((o) => o.dna).length} cheeses with DNA readings here, these have the most in common with ${esc(c.name)}.</p><div>${near.map(([s, o]) => `<a href="${urlOf(o)}"><img src="${pic(o)}" width="800" height="600" alt="" loading="lazy"><b>${esc(o.name)}</b><span>${pct(s)} the same</span></a>`).join("")}</div></section>` : ""}
  ${sets.length ? `<section class="p-apart"><h2>What sets it apart</h2><ul>${sets.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>` : ""}
  <section class="p-end"><h2>Where this comes from</h2><ul>${set[2].map((n) => `<li><a href="${href(PAPERS[n][0])}">${esc(PAPERS[n][1])}</a>, ${esc(PAPERS[n][2])}</li>`).join("")}${c.slug ? `<li><a href="https://www.cheese.com/${c.slug}/">${esc(c.name)} on cheese.com</a>, for the milk, place and taste</li>` : ""}</ul><p><a class="p-go" href="/cheese/">See all the cheeses</a></p></section>
</main>
</body>
</html>
`;
}
