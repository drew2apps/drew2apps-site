// One cheese, cut open: what sets it apart, who lives in it, and the zoom. And two cheeses side by side.
import { KINDS, COUNTRIES, PAPERS, SETS } from './cheesedata.js';
import { CAST, icon } from './cheesecast.js';
import { dive, STEP } from './cheesedive.js';
import { full } from './cheesepic.js';
import { PAIRS } from './cheesenotes.js';
import { C, byId, esc, words, num, milks, landShort, ageText, apart, like, search, soft, twins, tested as closestTested, overlap, testNote, pct, sizeOf } from './cheesebook.js';

const link = (d) => (d.startsWith('http') ? d : 'https://doi.org/' + d);
const chips = (list, other) => list.map((w) => `<li${other && !other.includes(w) ? ' class="only"' : ''}>${esc(w)}</li>`).join('');
const from = (c) => { const l = c.lands.map((x) => COUNTRIES[x]); return [c.region, l.length > 3 ? l.slice(0, 3).join(', ') + ' and others' : words(l.join(', '))].filter(Boolean).join(', '); };
const latin = (k, loose) => soft(loose ? CAST[k][0].split(' ')[0] : CAST[k][0]);
const crowdLine = (c) => { const [v, o] = twins(c, 1)[0]; return `<p class="c-twin">Closest crowd: <button type="button" data-vs="${o.i}">${esc(o.name)}</button> The two share ${pct(v)} of it.</p>`; };
export const partner = (c) => { const p = PAIRS.find((q) => q[0] === c.id || q[1] === c.id); return p ? byId.get(p[0] === c.id ? p[1] : p[0]) : like(c)[0]; };

export const panelHtml = `<aside class="c-panel" role="dialog" aria-labelledby="c-title" hidden><button type="button" class="c-shut" aria-label="Close">×</button><div class="c-big"></div>
  <div class="c-zoom"><input type="range" id="c-deep" min="0" max="1" step="0.01" value="0" aria-label="Look closer"><p aria-hidden="true"><button type="button" data-deep="${STEP.whole}" tabindex="-1">Whole</button><button type="button" data-deep="${STEP.cut}" tabindex="-1">Cut open</button><button type="button" data-deep="${STEP.close}" tabindex="-1">Close up</button><button type="button" data-deep="${STEP.tiny}" tabindex="-1">Who’s in it</button></p></div>
  <div class="c-info" tabindex="-1"></div></aside>
  <div class="c-vs" role="dialog" aria-label="Two cheeses side by side" hidden><button type="button" class="c-shut" aria-label="Close">×</button><div class="v-in" tabindex="-1"></div></div>`;

export function mountPanel(root, { keyed, pics, open, compare, lucky, find, vat }) {
  const $ = (q) => root.querySelector(q), panel = $('.c-panel'), info = $('.c-info'), deep = $('#c-deep'), vs = $('.c-vs'), vin = $('.v-in'); let big = null, now = null;
  const go = (x) => { deep.value = x; big?.to(+x); $('.c-zoom').querySelectorAll('button').forEach((b) => b.classList.toggle('on', Math.abs(b.dataset.deep - x) < 0.17)); };
  deep.addEventListener('input', () => go(deep.value));
  $('.c-zoom').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { const x = +b.dataset.deep, a = +deep.value; const t0 = performance.now(); const step = (n) => { const t = Math.min(1, (n - t0) / 900); go(a + (x - a) * t); if (t < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); } });

  function show(c) {
    now = c; const milk = milks(c), age = ageText(c), sets = apart(c), mate = partner(c), tested = c.dna ? c : closestTested(c), set = c.set < 0 ? null : SETS[c.set];
    const line = [c.milk === 32 ? 'Made from nuts or other plants, no milk' : milk.length ? `${c.raw === 2 ? 'Raw ' : ''}${words(milk.join(', '))} milk`.replace(/^./, (x) => x.toUpperCase()) : '', from(c)].filter(Boolean).join('. ');
    const facts = [['Size', sizeOf(c)], ['Type', [KINDS[c.kind], c.type].filter(Boolean).join(', ').toLowerCase()], ['Age', age], ['Rind', c.rind], ['Also called', c.alias]].filter((f) => f[1]);
    const why = c.found === 2 ? '' : c.found === 1 ? `<p>We haven’t found a study of ${esc(c.name)} itself. These are the ones usually found in cheeses made this way.</p>` : /^(11|12)$/.test(c.kind) ? '<p>Fresh cheeses get eaten before much can move in, and we haven’t found a study of this one.</p>' : '<p>We haven’t found a study of this one.</p>';
    const says = [['Tastes', c.flavour], ['Feels', c.texture], ['Smells', c.aroma]].filter((x) => x[1].length);
    info.innerHTML = `<h2 id="c-title">${esc(c.name)}</h2><p class="c-made">${esc(line)}</p>
      ${c.note ? `<p class="c-note">${esc(c.note)}</p>` : ''}
      ${sets.length ? `<h3>What sets it apart</h3><ul class="c-apart">${sets.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : c.note ? '' : `<p class="c-note">On paper it’s hard to tell from ${esc(like(c)[0].name)}.</p>`}
      ${full(c) ? '' : '<p class="c-drawn">The picture shows its type, drawn from the shape, rind and colour listed for it.</p>'}
      <dl class="c-says">${says.map(([a, l]) => `<div><dt>${a}</dt><dd><ul>${chips(l)}</ul></dd></div>`).join('')}</dl>
      <p class="c-like"><button type="button" data-vs="${mate.i}">Compare with ${esc(mate.name)}</button></p>
      <h3>${c.found === 2 ? 'Found living in it' : c.found === 1 ? 'Probably living in it' : 'Who lives here?'}</h3>${why}
      ${c.live.length ? `<ul class="c-live">${c.live.map(([k, loose]) => `<li><button type="button" data-meet="${k}" aria-expanded="false">${icon(k)}<span>${latin(k, loose)}</span>${c.dna?.by[k] >= 1 ? `<b>${pct(c.dna.by[k])}</b><i style="width:${Math.max(3, c.dna.by[k])}%"></i>` : ''}</button></li>`).join('')}</ul>` : ''}
      ${c.dna ? `<p class="c-plus">${testNote(c)}</p>${crowdLine(c)}` : ''}
      ${tested ? `<div class="c-turn"><p>${c.dna ? 'What if someone else moved in? Change the crowd and see which cheese it turns into.' : `We have no DNA reading for this one. The most similar cheese that has one is ${esc(tested.name)}.`}</p><button type="button" data-vat="${tested.i}">${c.dna ? 'Change its crowd' : `Change ${esc(tested.name)}’s crowd`}</button></div>` : ''}
      ${c.page ? `<p class="c-like"><a href="/cheese/${c.id}/">${esc(c.name)}’s own page</a></p>` : ''}
      ${set?.[1] ? `<p class="c-plus">Also: ${esc(set[1])}.</p>` : ''}
      ${set ? `<p class="c-src">${set[2].map((n) => `<a href="${link(PAPERS[n][0])}">${esc(PAPERS[n][2])}</a>`).join('')}</p>` : ''}
      <dl>${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
      <h3>Try next</h3><p class="c-like">${like(c).map((o) => `<button type="button" data-c="${o.i}">${esc(o.name)}</button>`).join('')}<button type="button" data-luck>Surprise me</button></p>
      ${c.slug ? `<p class="c-src"><a href="https://www.cheese.com/${c.slug}/">${esc(c.name)} on cheese.com</a></p>` : ''}`;
    panel.hidden = false; if (!big) big = dive($('.c-big')); big.show(c); const own = full(c); deep.min = own ? 0 : STEP.cut; deep.max = c.live.length ? 1 : STEP.close; $(`[data-deep="${STEP.tiny}"]`).hidden = !c.live.length; $(`[data-deep="${STEP.whole}"]`).hidden = !own; $(`[data-deep="${STEP.close}"]`).hidden = !own && c.live.length > 0; go(STEP.cut); panel.scrollTop = 0; info.focus({ preventScroll: true });
  }
  info.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.meet) {
      const k = d.meet, was = b.classList.contains('on'); info.querySelectorAll('.c-bug').forEach((o) => o.remove()); info.querySelectorAll('[data-meet]').forEach((o) => { o.classList.toggle('on', o === b && !was); o.setAttribute('aria-expanded', o === b && !was); });
      big.light(was ? null : k); if (!was) b.insertAdjacentHTML('afterend', `<div class="c-bug">${CAST[k][4]} <button type="button" data-find="${k}">${keyed[k].length === 1 ? 'Show me the cheese' : `See all ${num(keyed[k].length)} cheeses with it`}</button></div>`);
    } else if (d.vat) vat(C[d.vat]); else if (d.find) find(d.find); else if (d.vs) compare(now, C[d.vs]); else if (d.c) open(C[d.c]); else lucky();
  });

  // ---------- side by side ----------
  function versus(a, b) {
    const both = [a, b], side = (c, n) => `<div class="v-one"><canvas data-side="${n}"></canvas><h2>${esc(c.name)}</h2>${c.note ? `<p>${esc(c.note)}</p>` : ''}</div>`, rows = [];
    const row = (t, x, y, list) => { if ((list ? x.length || y.length : x || y)) rows.push([t, x, y, list]); };
    row('Milk', a.milk === 32 ? 'none' : words(milks(a).join(', ')), b.milk === 32 ? 'none' : words(milks(b).join(', '))); row('From', landShort(a), landShort(b)); row('Type', KINDS[a.kind], KINDS[b.kind]); row('Age', ageText(a), ageText(b)); row('Rind', a.rind, b.rind);
    row('Tastes', a.flavour, b.flavour, 1); row('Feels', a.texture, b.texture, 1); row('Smells', a.aroma, b.aroma, 1);
    const live = both.map((c) => c.live.map((l) => l[0])), bugs = (n) => (live[n].length ? `<ul class="v-bugs">${both[n].live.map(([k, loose]) => `<li${live[1 - n].includes(k) ? '' : ' class="only"'}>${icon(k)}<span>${latin(k, loose)}${both[n].dna?.by[k] >= 1 ? ` ${pct(both[n].dna.by[k])}` : ''}</span></li>`).join('')}</ul>` : '<p>No study found</p>');
    const cell = (v, o, list) => (list ? (v.length ? `<ul>${chips(v, o)}</ul>` : '<p>Not listed</p>') : `<p${v && o && v !== o ? ' class="only"' : ''}>${esc(v || 'Not listed')}</p>`);
    vin.innerHTML = `<div class="v-top">${side(a, 0)}${side(b, 1)}</div><p class="v-key"><i></i>Only this one of the two</p>
      ${rows.map(([t, x, y, l]) => `<section class="v-row"><h3>${t}</h3><div>${cell(x, y, l)}</div><div>${cell(y, x, l)}</div></section>`).join('')}
      <section class="v-row"><h3>Lives in it</h3><div>${bugs(0)}</div><div>${bugs(1)}</div></section>
      ${a.dna && b.dna && a.dna.part === b.dna.part ? `<p class="v-foot">By DNA, their crowds are ${pct(overlap(a, b))} the same.</p>` : ''}
      ${both.some((c) => c.found !== 2 && c.live.length) ? `<p class="v-foot">For ${words(both.filter((c) => c.found !== 2 && c.live.length).map((c) => esc(c.name)).join(', '))}, that’s who usually lives in the type.</p>` : ''}
      <div class="v-swap">${both.map((c, n) => `<div class="c-find"><label for="v-q${n}">Swap ${esc(c.name)} for</label><input type="search" id="v-q${n}" data-n="${n}" placeholder="Another cheese" autocomplete="off" spellcheck="false"><div class="c-hits" hidden></div></div>`).join('')}</div>
      <div class="v-more"><button type="button" data-one="${a.i}">Open ${esc(a.name)}</button><button type="button" data-one="${b.i}">Open ${esc(b.name)}</button></div>`;
    vs.hidden = false; vs.scrollTop = 0; vin.focus({ preventScroll: true }); vin.querySelectorAll('canvas').forEach((cv, n) => pics.watch(cv, both[n]));
    vin.querySelectorAll('input').forEach((q) => q.addEventListener('input', () => { const h = q.nextElementSibling, { list } = search(q.value); h.hidden = !q.value; h.innerHTML = list.length ? list.slice(0, 6).map((c) => `<button type="button" data-swap="${c.i}">${esc(c.name)} <i>${esc(landShort(c))}</i></button>`).join('') : '<p>No cheese by that name here.</p>'; }));
    vin.onclick = (e) => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.one) open(C[t.dataset.one]); else { const n = +t.closest('.c-find').querySelector('input').dataset.n, c = C[t.dataset.swap]; compare(n ? a : c, n ? c : b); } };
  }
  return { show, versus, hide() { panel.hidden = true; now = null; }, hideVs() { vs.hidden = true; vin.innerHTML = ''; }, dispose() { big?.dispose(); } };
}
