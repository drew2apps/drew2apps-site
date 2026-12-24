// Watch a rind move in: the order comes from Wolfe et al. 2014, who followed a natural-rind cheese in Vermont for 63 days.
import { clamp, mix, calm } from './kit.js';
import { CAST } from './cheesecast.js';

// how much of the rind each one holds on a given day: [day, share] points
const CAREFREE = {
  gram: [[0, 0.42], [3, 0.34], [7, 0.12], [14, 0.03], [63, 0.01]],
  leuco: [[0, 0.3], [3, 0.2], [7, 0.07], [21, 0.02], [63, 0.01]],
  cand: [[0, 0.26], [4, 0.24], [9, 0.12], [21, 0.05], [63, 0.03]],
  staph: [[0, 0.02], [3, 0.2], [7, 0.62], [14, 0.6], [24, 0.3], [63, 0.14]],
  deb: [[0, 0], [5, 0.05], [12, 0.13], [30, 0.11], [63, 0.1]],
  brevi: [[0, 0], [12, 0.02], [21, 0.17], [40, 0.24], [63, 0.24]],
  brachy: [[0, 0], [12, 0.01], [21, 0.12], [40, 0.18], [63, 0.2]],
  penic: [[0, 0], [12, 0.02], [21, 0.12], [40, 0.12], [63, 0.12]],
  scop: [[0, 0], [16, 0], [28, 0.09], [45, 0.15], [63, 0.17]],
};
const WASHED = { gram: CAREFREE.gram, leuco: CAREFREE.leuco, cand: CAREFREE.cand, staph: [[0, 0.02], [3, 0.2], [7, 0.4], [20, 0.12], [63, 0.05]], deb: [[0, 0], [4, 0.2], [10, 0.2], [30, 0.08], [63, 0.05]], geo: [[0, 0], [8, 0.08], [25, 0.08], [63, 0.05]], brevi: [[0, 0], [8, 0.1], [21, 0.3], [63, 0.33]], coryn: [[0, 0], [10, 0.08], [25, 0.2], [63, 0.22]], marine: [[0, 0], [8, 0.06], [25, 0.16], [63, 0.22]], psych: [[0, 0], [8, 0.05], [25, 0.1], [63, 0.12]] };
const DUSTED = { gram: [[0, 0.3], [4, 0.1], [10, 0.03], [63, 0.05]], leuco: [[0, 0.35], [5, 0.15], [14, 0.04], [63, 0.02]], cand: [[0, 0.2], [5, 0.05], [63, 0.01]], cam: [[0, 0.08], [4, 0.35], [9, 0.62], [63, 0.55]], geo: [[0, 0.07], [4, 0.32], [9, 0.28], [63, 0.26]], marine: [[0, 0], [14, 0.02], [63, 0.1]] };
const WAYS = {
  alone: { mix: CAREFREE, rind: ['#fff1cf', '#e9cf9a', '#b08c5c', '#8d7a63'], say: [[0, 'Day one. It’s bare curd, and whatever was in the milk and the room is sitting on it.'], [4, 'Staph is moving in. These are the cheese kinds, and salt doesn’t bother them.'], [7, 'One week, and Staph owns the place. The first arrivals are nearly gone.'], [16, 'Yeasts have eaten a lot of the acid, so the rind is getting friendlier.'], [21, 'Three weeks. Brevibacterium, Brachybacterium and wild Penicillium have settled in.'], [32, 'Now the slow brown mould turns up. The rind is dry and starting to look like stone.'], [50, 'Nine weeks in, it’s a settled neighbourhood. This is the rind on a cave-aged tomme.']] },
  wash: { mix: WASHED, rind: ['#fff1cf', '#ffd48a', '#f09a3e', '#dd6a24'], say: [[0, 'Same bare curd. This time you wipe it with salt water every few days.'], [5, 'Salt-proof yeasts go first and eat the acid.'], [12, 'Mould can’t get a grip, because you keep wiping it off.'], [21, 'It’s going orange and sticky, and it’s starting to smell like feet.'], [40, 'Sea bacteria are in the mix now, on a cheese that may never have been near the sea. Think Limburger.']] },
  dust: { mix: DUSTED, rind: ['#fff1cf', '#fff6e4', '#fffdf6', '#f6efdf'], say: [[0, 'Same bare curd, dusted with white mould on purpose.'], [4, 'The mould is winning already. You’re looking at the start of white fur.'], [9, 'Fully furred. There’s hardly room for anyone else.'], [21, 'Underneath, the cheese is going soft from the outside in. Eat it about now.'], [40, 'Left this long, it’s all ammonia and regret.']] },
};
const at = (pts, d) => { let i = 0; while (i < pts.length - 2 && d > pts[i + 1][0]) i++; const [a, x] = pts[i], [b, y] = pts[i + 1]; return mix(x, y, clamp((d - a) / (b - a), 0, 1)); };
const color = (k) => (k === 'gram' ? '#7d8fa8' : CAST[k][3]), label = (k) => (k === 'gram' ? 'Milk leftovers' : CAST[k][0]);

export const labSection = `<section class="c-lab"><div class="c-dish"><canvas aria-hidden="true"></canvas><p class="c-day"><b>0</b><span>days old</span></p></div>
  <div class="c-side"><h2>Watch a rind move in</h2><p>Researchers followed one Vermont cheese for its first 63 days. The same crowd arrives in the same order every time.</p>
  <div class="c-ways" role="group" aria-label="What to do with the rind"><button type="button" data-way="alone" aria-pressed="true">Leave it alone</button><button type="button" data-way="wash" aria-pressed="false">Wash it with brine</button><button type="button" data-way="dust" aria-pressed="false">Dust it with white mould</button></div>
  <label for="c-days">Let it age</label><input id="c-days" type="range" min="0" max="63" step="0.5" value="0">
  <p class="c-say" role="status"></p><ul class="c-who"></ul></div></section>`;

export function mountLab(root) {
  const $ = (q) => root.querySelector(q), cv = $('.c-dish canvas'), g = cv.getContext('2d'), dish = $('.c-dish'), range = $('#c-days');
  let way = 'alone', day = 0, w = 1, h = 1, raf = 0, said = -1, touched = false;
  const rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
  // every spot on the rind has its own tastes, so neighbours change hands at different times
  const spots = []; for (let i = 0; i < 620; i++) { let best = null, far = -1; for (let k = 0; k < 7; k++) { const p = [rnd(), rnd()]; let d = 9; for (const s of spots) d = Math.min(d, Math.hypot((s.x - p[0]) * 1.25, s.y - p[1])); if (d > far) { far = d; best = p; } } spots.push({ x: best[0], y: best[1], u: rnd(), a: rnd() * 6.28, z: 0.75 + rnd() * 0.6, lag: (rnd() - 0.5) * 5 }); }
  const lerpHex = (a, b, t) => { const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], t))).join()})`; };
  const who = (s, d) => { const m = WAYS[way].mix, keys = Object.keys(m), dd = clamp(d + s.lag * Math.min(1, d / 6), 0, 63); let sum = 0; const v = keys.map((k) => { const q = at(m[k], dd); sum += q; return q; }); let t = s.u * sum; for (let i = 0; i < keys.length; i++) { t -= v[i]; if (t <= 0) return keys[i]; } return keys[0]; };
  const glyph = {
    dots: (r) => { for (const [x, y] of [[-0.55, -0.3], [0.45, -0.45], [0, 0.35], [-0.75, 0.55], [0.8, 0.4]]) { g.beginPath(); g.arc(x * r, y * r, r * 0.46, 0, 7); g.fill(); } },
    chain: (r) => { for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(i * r * 0.62, Math.sin(i * 1.2) * r * 0.35, r * 0.36, 0, 7); g.fill(); } },
    rods: (r) => { g.lineCap = 'round'; g.lineWidth = r * 0.5; g.beginPath(); g.moveTo(-r * 0.8, -r * 0.5); g.lineTo(r * 0.1, -r * 0.7); g.moveTo(-r * 0.2, r * 0.1); g.lineTo(r * 0.8, r * 0.3); g.moveTo(-r * 0.8, r * 0.7); g.lineTo(-r * 0.05, r * 0.85); g.stroke(); },
    yeast: (r) => { g.beginPath(); g.ellipse(0, 0, r * 0.9, r * 0.72, 0.4, 0, 7); g.fill(); g.beginPath(); g.arc(r * 0.95, -r * 0.5, r * 0.36, 0, 7); g.fill(); },
    fuzz: (r) => { g.lineCap = 'round'; g.lineWidth = r * 0.17; g.beginPath(); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28, q = r * (1.25 + 0.5 * Math.sin(i * 2.4)); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + 0.3) * q * 0.6, Math.sin(a + 0.3) * q * 0.6, Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.5, 0, 7); g.fill(); },
  };
  const FORM = { gram: 'rods', leuco: 'chain', cand: 'yeast', staph: 'dots', deb: 'yeast', brevi: 'rods', brachy: 'rods', coryn: 'rods', marine: 'rods', psych: 'dots', penic: 'fuzz', scop: 'fuzz', cam: 'fuzz', geo: 'fuzz' };
  const draw = () => {
    raf = 0; const R = WAYS[way].rind, t = clamp(day / 63 * 3, 0, 2.999), i = t | 0, unit = Math.sqrt(w * h / spots.length);
    g.fillStyle = lerpHex(R[i], R[i + 1], t - i); g.fillRect(0, 0, w, h);
    const full = clamp(0.35 + day / 12, 0, 1), list = spots.map((s) => [s, who(s, day)]).sort((a, b) => (FORM[a[1]] === 'fuzz') - (FORM[b[1]] === 'fuzz'));
    for (const [s, k] of list) {
      if (s.z - 0.75 > full * 0.62) continue;
      const fuzz = FORM[k] === 'fuzz', r = unit * 0.4 * s.z * (fuzz ? 1 + clamp((day - 6) / 30, 0, 0.6) : 1), c = k === 'cam' ? '#ffffff' : color(k);
      g.save(); g.translate(s.x * w, s.y * h); g.rotate(s.a);
      if (k === 'cam' || k === 'geo') { g.fillStyle = g.strokeStyle = 'rgba(120,90,50,.28)'; g.translate(1.5, 2); glyph[FORM[k]](r); g.translate(-1.5, -2); }
      g.fillStyle = g.strokeStyle = c; glyph[FORM[k]](r); g.restore();
    }
    $('.c-day b').textContent = Math.round(day);
    const say = WAYS[way].say; let n = 0; while (n < say.length - 1 && day >= say[n + 1][0]) n++; const id = way + n; if (id !== said) { said = id; $('.c-say').textContent = say[n][1]; }
    const m = WAYS[way].mix, tot = Object.values(m).reduce((q, p) => q + at(p, day), 0);
    $('.c-who').innerHTML = Object.keys(m).map((k) => [k, at(m[k], day) / tot]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => `<li><i style="background:${k === 'cam' ? '#fff' : color(k)}"></i>${label(k)}</li>`).join('');
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const ro = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio); w = dish.clientWidth; h = dish.clientHeight; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); draw(); }); ro.observe(dish);
  let play = 0; const run = (from, to, ms) => { cancelAnimationFrame(play); if (calm.matches) { day = to; range.value = to; ask(); return; } const t0 = performance.now(); const step = (now) => { const t = clamp((now - t0) / ms, 0, 1); day = mix(from, to, t); range.value = day; draw(); if (t < 1) play = requestAnimationFrame(step); }; play = requestAnimationFrame(step); };
  range.addEventListener('input', () => { touched = true; cancelAnimationFrame(play); day = +range.value; ask(); });
  $('.c-ways').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; touched = true; way = b.dataset.way; root.querySelectorAll('.c-ways button').forEach((o) => o.setAttribute('aria-pressed', o === b)); run(0, 63, 7000); });
  const io = new IntersectionObserver((e) => { if (e[0].isIntersecting && !touched) { touched = true; run(0, 26, 4200); } }, { threshold: 0.55 }); io.observe(dish);
  return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(play); };
}
