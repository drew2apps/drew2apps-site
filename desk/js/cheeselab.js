// Four cheeses that were followed from the first day. Danbo's shares are the measured ones; for the others the order and the timing are measured and the amounts are drawn by eye.
import { clamp, mix, calm } from './kit.js';
import { CAST } from './cheesecast.js';

// who holds how much at a given time: [time, share] points
const WAYS = {
  tomme: { name: 'Vermont tomme', unit: 'day', end: 63, about: 'A dry rind, left alone in a cellar.', doi: '10.1016/j.cell.2014.05.041', cite: 'Wolfe et al., Cell 2014', rind: ['#fff1cf', '#e9cf9a', '#b08c5c', '#8d7a63'],
    mix: { gram: [[0, 0.42], [3, 0.34], [7, 0.12], [14, 0.03], [63, 0.01]], leuco: [[0, 0.3], [3, 0.2], [7, 0.07], [21, 0.02], [63, 0.01]], cand: [[0, 0.26], [4, 0.24], [9, 0.18], [21, 0.14], [63, 0.12]], staph: [[0, 0.02], [3, 0.2], [7, 0.62], [14, 0.6], [24, 0.3], [63, 0.14]], brevi: [[0, 0], [12, 0.02], [21, 0.17], [40, 0.24], [63, 0.24]], brachy: [[0, 0], [12, 0.01], [21, 0.12], [40, 0.18], [63, 0.2]], penic: [[0, 0], [12, 0.02], [21, 0.12], [40, 0.12], [63, 0.12]], scop: [[0, 0], [16, 0], [28, 0.09], [45, 0.15], [63, 0.17]] },
    say: [[0, 'Day one. It’s bare curd, and whatever was in the milk and the room is sitting on it.'], [4, 'Staph is moving in. These are the cheese kinds, and salt doesn’t bother them.'], [7, 'One week, and Staph owns the place. The first bacteria are nearly gone.'], [16, 'The acid is getting eaten, so the rind is friendlier to newcomers.'], [21, 'Three weeks. Brevibacterium, Brachybacterium and wild Penicillium have settled in.'], [32, 'Now the slow brown mould turns up. The rind is dry and starting to look like stone.'], [50, 'Nine weeks in, it’s a settled neighbourhood. Batch after batch went the same way.']] },
  danbo: { name: 'Danbo', unit: 'day', end: 126, real: true, about: 'A Danish cheese, smeared with old rind and brine.', doi: '10.1016/j.ijfoodmicro.2015.09.012', cite: 'Ryssel et al., Int J Food Microbiol 2015', rind: ['#fff1cf', '#ffd48a', '#f09a3e', '#dd6a24'],
    mix: { lactis: [[0, 0.947], [6, 0.1], [28, 0.01], [126, 0.01]], staph: [[0, 0], [6, 0.755], [28, 0.179], [126, 0.179]], coryn: [[0, 0], [6, 0], [28, 0.551], [126, 0.551]], brevi: [[0, 0], [6, 0], [28, 0.104], [126, 0.104]], clos: [[0, 0], [6, 0], [28, 0.05], [126, 0.05]], other: [[0, 0.053], [6, 0.145], [28, 0.106], [126, 0.106]] },
    say: [[0, 'Fresh curd. It’s 95% Lactococcus, the bacterium that soured the milk.'], [4, 'Six days and a salt bath later, Lactococcus is down to 10%. Staph has 76% of the rind.'], [12, 'The rind gets smeared, and nearly every yeast on it is Debaryomyces. It eats the acid and lets the next lot in.'], [28, 'By week four Corynebacterium has more than half. Brevibacterium is bringing the smell.'], [70, 'After that it hardly shifts, right up to week 18. Inside, it’s still 94% Lactococcus. Nobody told them.']] },
  gouda: { name: 'Gouda', unit: 'week', end: 100, about: 'The inside of the cheese this time, for nearly two years.', doi: '10.1016/j.ijfoodmicro.2024.110557', cite: 'Decadt et al., Int J Food Microbiol 2024', rind: ['#fff1cf', '#ffe49a', '#f7c04e', '#e09a2e'],
    mix: { lactis: [[0, 0.95], [5, 0.85], [9, 0.45], [14, 0.15], [100, 0.04]], casei: [[0, 0.02], [5, 0.12], [9, 0.5], [14, 0.8], [100, 0.86]], other: [[0, 0.03], [100, 0.1]] },
    say: [[0, 'The starter is in charge. It’s Lactococcus nearly wall to wall.'], [6, 'Two months in, the starter is dying off, though its DNA hangs around for years.'], [11, 'Of the ones still alive, Lacticaseibacillus paracasei is now on top. It probably came in with the milk and waited.'], [40, 'Out on the rind, salt lovers from the brine bath have shown up: Tetragenococcus, the one from soy sauce, and a rod called Loigolactobacillus.'], [75, 'Still paracasei, coming up on two years.']] },
  gold: { name: 'Cougar Gold', unit: 'month', end: 18, about: 'A cheddar type from Washington State University that ages in a sealed can.', doi: '10.1016/j.ijfoodmicro.2025.111543', cite: 'Chiu et al., Int J Food Microbiol 2026', rind: ['#fff6df', '#fff0c4', '#ffe7a4', '#f7d98a'],
    mix: { lactis: [[0, 0.94], [3, 0.7], [6, 0.25], [12, 0.12], [18, 0.2]], helv: [[0, 0.03], [3, 0.25], [6, 0.7], [12, 0.76], [18, 0.4]], other: [[0, 0.03], [12, 0.12], [18, 0.4]] },
    say: [[0, 'Into the can it goes, full of Lactococcus.'], [3, 'Three months. Lactococcus is fading and Lactobacillus helveticus is climbing.'], [6, 'Now helveticus runs the can. It chops up protein, and you get sweet and nutty.'], [13, 'Past a year even helveticus starts to drop. In cans that puffed up with gas, there was a different crowd, led by one named after Utah’s Wasatch mountains.']] },
};
const OWN = { gram: ['Milk leftovers', '#7d8fa8'], other: ['Everyone else', '#9a948a'], clos: ['Clostridiisalibacter', '#5b6fc0'] };
const at = (pts, d) => { let i = 0; while (i < pts.length - 2 && d > pts[i + 1][0]) i++; const [a, x] = pts[i], [b, y] = pts[i + 1]; return mix(x, y, clamp((d - a) / (b - a), 0, 1)); };
const color = (k) => (OWN[k] ? OWN[k][1] : CAST[k][3]), label = (k) => (OWN[k] ? OWN[k][0] : CAST[k][0].replace(/^Lactococcus lactis$/, 'Lactococcus'));

export const labSection = `<section class="c-lab"><div class="c-dish"><canvas aria-hidden="true"></canvas><p class="c-day"><b>0</b><span></span></p></div>
  <div class="c-side"><h2>Watch the crowd change</h2><p>The crowd in a cheese doesn’t stay the same as it ages. Researchers followed these four from the start.</p>
  <div class="c-ways" role="group" aria-label="Which cheese to follow">${Object.entries(WAYS).map(([k, d]) => `<button type="button" data-way="${k}" aria-pressed="${k === 'tomme'}">${d.name}</button>`).join('')}</div>
  <p class="c-about"></p><label for="c-days">Let it age</label><input id="c-days" type="range" min="0" max="63" step="0.25" value="0">
  <p class="c-say" role="status"></p><ul class="c-who"></ul><p class="c-src2"></p></div></section>`;

export function mountLab(root) {
  const $ = (q) => root.querySelector(q), cv = $('.c-dish canvas'), g = cv.getContext('2d'), dish = $('.c-dish'), range = $('#c-days');
  let way = 'tomme', day = 0, w = 1, h = 1, raf = 0, said = -1, touched = false;
  const rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
  // every spot on the rind has its own tastes, so neighbours change hands at different times
  const spots = []; for (let i = 0; i < 620; i++) { let best = null, far = -1; for (let k = 0; k < 7; k++) { const p = [rnd(), rnd()]; let d = 9; for (const s of spots) d = Math.min(d, Math.hypot((s.x - p[0]) * 1.25, s.y - p[1])); if (d > far) { far = d; best = p; } } spots.push({ x: best[0], y: best[1], u: rnd(), a: rnd() * 6.28, z: 0.75 + rnd() * 0.6, lag: (rnd() - 0.5) * 0.08 }); }
  const lerpHex = (a, b, t) => { const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], t))).join()})`; };
  const who = (s, d) => { const m = WAYS[way].mix, keys = Object.keys(m), E = WAYS[way].end, dd = clamp(d + s.lag * E * Math.min(1, d / E * 10), 0, E); let sum = 0; const v = keys.map((k) => { const q = at(m[k], dd); sum += q; return q; }); let t = s.u * sum; for (let i = 0; i < keys.length; i++) { t -= v[i]; if (t <= 0) return keys[i]; } return keys[0]; };
  const glyph = {
    dots: (r) => { for (const [x, y] of [[-0.55, -0.3], [0.45, -0.45], [0, 0.35], [-0.75, 0.55], [0.8, 0.4]]) { g.beginPath(); g.arc(x * r, y * r, r * 0.46, 0, 7); g.fill(); } },
    chain: (r) => { for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(i * r * 0.62, Math.sin(i * 1.2) * r * 0.35, r * 0.36, 0, 7); g.fill(); } },
    rods: (r) => { g.lineCap = 'round'; g.lineWidth = r * 0.5; g.beginPath(); g.moveTo(-r * 0.8, -r * 0.5); g.lineTo(r * 0.1, -r * 0.7); g.moveTo(-r * 0.2, r * 0.1); g.lineTo(r * 0.8, r * 0.3); g.moveTo(-r * 0.8, r * 0.7); g.lineTo(-r * 0.05, r * 0.85); g.stroke(); },
    yeast: (r) => { g.beginPath(); g.ellipse(0, 0, r * 0.9, r * 0.72, 0.4, 0, 7); g.fill(); g.beginPath(); g.arc(r * 0.95, -r * 0.5, r * 0.36, 0, 7); g.fill(); },
    fuzz: (r) => { g.lineCap = 'round'; g.lineWidth = r * 0.17; g.beginPath(); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28, q = r * (1.25 + 0.5 * Math.sin(i * 2.4)); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + 0.3) * q * 0.6, Math.sin(a + 0.3) * q * 0.6, Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.5, 0, 7); g.fill(); },
  };
  const FORM = { gram: 'rods', other: 'dots', clos: 'rods', lactis: 'dots', casei: 'rods', helv: 'rods', leuco: 'chain', cand: 'yeast', staph: 'dots', deb: 'yeast', brevi: 'rods', brachy: 'rods', coryn: 'rods', marine: 'rods', psych: 'dots', penic: 'fuzz', scop: 'fuzz', cam: 'fuzz', geo: 'fuzz' };
  const draw = () => {
    raf = 0; const R = WAYS[way].rind, t = clamp(day / WAYS[way].end * 3, 0, 2.999), i = t | 0, unit = Math.sqrt(w * h / spots.length);
    g.fillStyle = lerpHex(R[i], R[i + 1], t - i); g.fillRect(0, 0, w, h);
    const full = clamp(0.35 + day / WAYS[way].end * 5, 0, 1), list = spots.map((s) => [s, who(s, day)]).sort((a, b) => (FORM[a[1]] === 'fuzz') - (FORM[b[1]] === 'fuzz'));
    for (const [s, k] of list) {
      if (s.z - 0.75 > full * 0.62) continue;
      const fuzz = FORM[k] === 'fuzz', r = unit * 0.4 * s.z * (fuzz ? 1 + clamp((day - 6) / 30, 0, 0.6) : 1), c = k === 'cam' ? '#ffffff' : color(k);
      g.save(); g.translate(s.x * w, s.y * h); g.rotate(s.a);
      if (k === 'cam' || k === 'geo') { g.fillStyle = g.strokeStyle = 'rgba(120,90,50,.28)'; g.translate(1.5, 2); glyph[FORM[k]](r); g.translate(-1.5, -2); }
      g.fillStyle = g.strokeStyle = c; glyph[FORM[k]](r); g.restore();
    }
    const D = Math.round(day); $('.c-day b').textContent = D; $('.c-day span').textContent = `${WAYS[way].unit}${D === 1 ? '' : 's'} old`;
    const say = WAYS[way].say; let n = 0; while (n < say.length - 1 && day >= say[n + 1][0]) n++; const id = way + n; if (id !== said) { said = id; $('.c-say').textContent = say[n][1]; }
    const m = WAYS[way].mix, tot = Object.values(m).reduce((q, p) => q + at(p, day), 0);
$('.c-who').innerHTML = Object.keys(m).map((k) => [k, at(m[k], day) / tot]).filter((x) => x[1] > 0.02).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `<li><i style="background:${color(k)}"></i>${label(k)}${WAYS[way].real ? ` <b>${Math.round(v * 100)}%</b>` : ''}</li>`).join('');
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const ro = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio); w = dish.clientWidth; h = dish.clientHeight; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); draw(); }); ro.observe(dish);
  let play = 0; const run = (from, to, ms) => { cancelAnimationFrame(play); if (calm.matches) { day = to; range.value = to; ask(); return; } const t0 = performance.now(); const step = (now) => { const t = clamp((now - t0) / ms, 0, 1); day = mix(from, to, t); range.value = day; draw(); if (t < 1) play = requestAnimationFrame(step); }; play = requestAnimationFrame(step); };
  range.addEventListener('input', () => { touched = true; cancelAnimationFrame(play); day = +range.value; ask(); });
  const pick = (k) => { const d = WAYS[k]; way = k; range.max = d.end; range.step = d.end / 252; $('.c-about').textContent = d.about; $('.c-src2').innerHTML = `${d.real ? 'The shares are the measured ones, filled in between samples.' : 'The order and timing are from the study. The amounts are drawn by eye.'} <a href="https://doi.org/${d.doi}">${d.cite}</a>`; root.querySelectorAll('.c-ways button').forEach((o) => o.setAttribute('aria-pressed', o.dataset.way === k)); };
  $('.c-ways').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; touched = true; pick(b.dataset.way); run(0, WAYS[way].end, 8000); }); pick(way);
  const io = new IntersectionObserver((e) => { if (e[0].isIntersecting && !touched) { touched = true; run(0, 26, 4200); } }, { threshold: 0.55 }); io.observe(dish);
  return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(play); };
}
