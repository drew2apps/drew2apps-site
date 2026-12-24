// The cheese in the panel. Whole, then cut open, then right up to the cut, then the microbes on it.
// The cheeses are drawn ahead of time (content/cheese/render), so all this does is turn the pages.
import { clamp, mix, ease, calm } from './kit.js';
import { full, turnOf, stillOf, closeOf, loaded } from './cheesepic.js';
import { tinyStage } from './cheesetiny.js';

// how far along the slider each step is
export const STEP = { whole: 0, cut: 0.33, close: 0.66, tiny: 1 };
const HOME = 6, LAST = 14, OPEN = 4, W = 480, H = 360; // the sheet: four pictures of it being cut open, then fifteen of it turning

export function dive(holder) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); holder.append(cv);
  let now = null, pics = {}, deep = 0, want = 0, at = HOME, v = 0, drag = null, tiny = null, tinyFor = null, raf = 0, then = 0, t = 0, w = 1, h = 1, k = 1, shown = false;
  const size = () => { w = holder.clientWidth || 1; h = holder.clientHeight || 1; k = Math.min(devicePixelRatio, 3); cv.width = Math.round(w * k); cv.height = Math.round(h * k); wake(); };
  const ro = new ResizeObserver(size);
  const get = (name, url) => { const c = now; if (pics[name] !== undefined || !url) return; pics[name] = null; loaded(url).then((i) => { if (now === c) { pics[name] = i; wake(); } }, () => {}); };
  // one picture, or a cell of the sheet, set in the middle; `z` brings it closer to the cut
  const put = (img, cell, a, z) => {
    if (a <= 0 || !img) return; const q = Math.min(w / 4, h / 3) * 1.02 * z, W2 = q * 4, H2 = q * 3; g.globalAlpha = Math.min(1, a);
    const x = w / 2 - W2 * mix(0.5, 0.4, clamp((z - 1) / 1.2, 0, 1)), y = h / 2 - H2 * mix(0.5, 0.56, clamp((z - 1) / 1.2, 0, 1));
    if (cell < 0) g.drawImage(img, x, y, W2, H2); else g.drawImage(img, (cell % 5) * W, Math.floor(cell / 5) * H, W, H, x, y, W2, H2);
  };
  const paint = () => {
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); const { turn, still, close } = pics, z = ease(clamp((deep - STEP.cut) / (STEP.close - STEP.cut), 0, 1)), zoom = (1 + z * (turn || close ? 1.5 : 0.55)) * (calm.matches ? 1 : 0.86 + 0.14 * (1 - (1 - t) ** 3)), a = calm.matches ? 1 : t;
    const over = close ? clamp((z - 0.4) / 0.45, 0, 1) : 0;
    if (over < 1) {
      if (turn && deep < STEP.cut - 0.001) { const f = deep / STEP.cut * OPEN, i = Math.floor(f); put(turn, i, a, zoom); put(turn, i + 1 >= OPEN ? OPEN + HOME : i + 1, a * (f - i), zoom); } else {
        const i = Math.floor(at), f = at - i, off = clamp(Math.abs(at - HOME) * 2.5, 0, 1);
        if (turn && (off > 0 || !still)) { put(turn, OPEN + i, a, zoom); put(turn, OPEN + Math.min(i + 1, LAST), a * f, zoom); }
        if (still) put(still, -1, a * (1 - off), zoom);
      }
    }
    if (over > 0) { const q = Math.max(w / 4, h / 3) * mix(0.8, 1.04, z), W2 = q * 4, H2 = q * 3; g.globalAlpha = over; g.drawImage(close, (w - W2) / 2, (h - H2) / 2, W2, H2); }
    g.globalAlpha = 1;
  };
  const frame = (n) => {
    raf = 0; if (!now || !cv.isConnected) return; const dt = Math.min(0.05, (n - then) / 1000 || 0.016); then = n; t = Math.min(1, t + dt * 2.6);
    deep = calm.matches ? want : mix(deep, want, 1 - Math.exp(-dt * 8)); if (Math.abs(deep - want) < 0.002) deep = want;
    const small = deep > STEP.close && now.live.length;
    if (drag === null) { at += v * dt; v *= Math.exp(-dt * 4); if (at < 0 || at > LAST) v = 0; at = clamp(at, 0, LAST); if (Math.abs(v) < 0.05) v = 0; if (deep > STEP.cut + 0.02 && !small) { at = mix(at, HOME, 1 - Math.exp(-dt * 9)); if (Math.abs(at - HOME) < 0.02) at = HOME; } }
    if (small && tinyFor !== now) { tiny ||= tinyStage(holder); tiny.show(now); tinyFor = now; }
    const x = clamp((deep - STEP.close) / (STEP.tiny - STEP.close), 0, 1), seen = clamp(x / 0.14, 0, 1); if (tiny) { tiny.near(small ? x : 0); tiny.fade(small ? seen : 0); }
    cv.style.opacity = small ? 1 - seen : 1; if (seen < 1 || !small) paint();
    if (t < 1 || deep !== want || v || drag !== null || (deep > STEP.cut + 0.02 && !small && at !== HOME)) wake();
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  cv.addEventListener('pointerdown', (e) => { drag = e.clientX; v = 0; cv.setPointerCapture(e.pointerId); then = performance.now(); });
  cv.addEventListener('pointermove', (e) => { if (drag === null) return; const dx = e.clientX - drag; drag = e.clientX; if (deep > STEP.close) tiny?.turn(-dx * 0.011); else if (pics.turn && deep >= STEP.cut - 0.02 && deep < STEP.cut + 0.1) { at = clamp(at + dx * 0.035, 0, LAST); v = mix(v, dx * 1.4, 0.4); } wake(); });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { drag = null; wake(); });
  ro.observe(holder); size();
  return {
    show(c) {
      now = c; pics = {}; t = 0; v = 0; at = HOME; deep = want = STEP.cut; tinyFor = null; tiny?.near(0); tiny?.fade(0); cv.style.opacity = 1; get('still', stillOf(c)); if (full(c)) get('turn', turnOf(c)); then = performance.now(); wake();
    },
    to(x) { want = x; if (x > STEP.cut + 0.01 && now && full(now)) get('close', closeOf(now)); wake(); }, light(q) { tiny?.light(q); },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); tiny?.dispose(); now = null; },
  };
}
