// "How do you rule a ratio out?" The real proof for the ratio 4 : 3, played out step by step.
// A magic square with edge ratio 4 : 3 would give a point with fraction coordinates on y² = x(x + 256)(x + 81).
// That curve has exactly 16 such points (one is "at infinity"): CensusClosure.points_4_3 in the Lean project.
import { calm, ease } from './kit.js';

const PTS = [[-256, 0], [-216, 1080], [-216, -1080], [-144, 1008], [-144, -1008], [-96, 480], [-96, -480], [-81, 0], [0, 0], [24, 840], [24, -840], [144, 3600], [144, -3600], [864, 30240], [864, -30240]];
const at = (x, y) => PTS.findIndex((p) => p[0] === x && p[1] === y), twin = (i) => at(PTS[i][0], -PTS[i][1] || 0);
// where the line through two of the points meets the curve again (-1: it goes straight up)
const third = (i, j) => { const [a, b] = PTS[i], [c, d] = PTS[j]; if (a === c) return -1; const l = (d - b) / (c - a), x = Math.round(l * l - 337 - a - c); return at(x, Math.round(b + l * (x - a)) || 0); };
const START = [at(-256, 0), at(24, 840), at(24, -840)], minus = (n) => String(n).replace('-', '−');
const mod = (n) => ((n % 11) + 11) % 11;

export const html = `
    <section class="play"><div class="play-say"><h2>Try to escape</h2>
      <p>Take one ratio, 4 to 3. If a perfect square had it, that square would be hiding as a dot on this curve. And not just any dot: one you can write with whole numbers or fractions.</p>
      <p><b>Pick two dots.</b> The line through them always hits the curve once more, at another such dot. Keep going. See how far you get.</p>
      <p class="score" role="status"></p><p class="note"></p>
      <div class="acts"><button class="auto">Find the rest for me</button><button class="reset">Start again</button></div></div>
      <div class="board"><svg role="group" aria-label="The curve for the ratio 4 to 3"></svg><p class="fine">y² = x(x + 256)(x + 81), squeezed so every dot fits. Straight lines are still straight.</p></div></section>

    <section class="seats"><h2>Sixteen seats</h2><div class="seats-say"><p>You found 15 dots. The 16th is where the straight-up lines meet, infinitely far away. But how do you know there isn’t a 17th?</p>
      <p>Do the same sums on a clock with 11 hours. Now there are only 11 × 11 spots to try, and you can check every one. The curve has a seat at 15 of them, plus the one at infinity.</p>
      <p>Every dot that loops back needs a seat of its own. No two can share. So sixteen seats means sixteen dots, and that’s all.</p><p class="note" role="status">Pick a seat to see who’s in it.</p></div>
      <div class="clock" role="group" aria-label="An 11 by 11 grid. Fifteen squares are seats."></div></section>

    <section class="three"><h2>Fifteen dots. Three chances.</h2><p>For a dot to turn into a magic square, its first number has to be 144 times a perfect square. Check them all.</p>
      <ul class="cards">${[-256, -216, -144, -96, -81, 0, 24, 144, 864].map((x) => { const pair = PTS.filter((p) => p[0] === x).length, ok = x === 0 || x === 144; return `<li class="${ok ? 'yes' : 'no'}"><b>${minus(x)}</b><span>${x < 0 ? 'Below zero' : x === 0 ? '144 × 0²' : x === 144 ? '144 × 1²' : x === 24 ? '144 × ⅙' : '144 × 6'}</span><i>${pair} dot${pair > 1 ? 's' : ''}</i></li>`; }).join('')}</ul>
      <div class="twist"><div><h3>So 4 to 3 does make a magic square</h3><p>The dots at 144 give you this one. Its edges are 7 and 1, then 7 and −1. That’s 8 to 6, or 4 to 3, and every line really does add up to 75. The catch: it’s the same three squares over and over. The dot at 0 repeats itself too.</p><p>That was every dot there is. So nine <em>different</em> squares with the ratio 4 to 3 can’t exist. Done.</p>
        <p class="out"><button class="show">Stack it up top</button><a href="https://github.com/drew2apps/magic-square-of-squares-lean/blob/main/lean_rank/LeanRank/CensusClosure.lean">See the proof in Lean</a></p></div>
        <table aria-label="25, 49, 1. 1, 25, 49. 49, 1, 25.">${[[5, 7, 1], [1, 5, 7], [7, 1, 5]].map((r) => `<tr>${r.map((v) => `<td class="v${v}">${v}<sup>2</sup></td>`).join('')}</tr>`).join('')}</table></div></section>

    <section class="wild"><h2>Most curves aren’t this polite</h2><p>The hard part is proving that every dot loops back. On plenty of curves they don’t. Here’s the curve for 5 to 2. Start from one dot and keep drawing lines, and the numbers just explode.</p>
      <ol class="boom" aria-label="The first number of each new dot, getting longer every time"></ol><p>Mathematicians call this the curve’s rank. Rank zero means every dot loops back, so you can check them all, like you just did. Any higher and there are endless dots, so you need another way in.</p></section>

    <section class="fall"><h2>How they fell</h2><ol>
      <li><b>304,191</b><div><h3>Every ratio up to 1,000</h3><p>All the ways the two edge totals could compare.</p></div></li>
      <li><b>425</b><div><h3>Remainders</h3><p>Squares only leave certain remainders. That alone knocked out 303,766.</p></div></li>
      <li><b>157</b><div><h3>Curves with a last dot</h3><p>268 fell the way 4 to 3 did: find every dot, check every dot.</p></div></li>
      <li><b>17</b><div><h3>Linked curves</h3><p>A perfect square would leave a dot on several curves at once. On 140 ratios those dots grow in steps that can’t stay matched, so only a few small ones needed checking.</p></div></li>
      <li><b>9</b><div><h3>Odd ones out</h3><p>Six fell by matching four dots at once. Two sit on a fancier curve with no dots at all.</p></div></li>
      <li><b>0</b><div><h3>The last nine</h3><p>These needed two rounds of the same trick, with imaginary numbers let in. Each one is checked in Lean from start to finish.</p></div></li></ol></section>`;

export function mount(root, stackUp) {
  const $ = (q) => root.querySelector(q), svg = $('.board svg'), NS = 'http://www.w3.org/2000/svg';
  const el = (tag, at, up = svg) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); up.append(e); return e; };
  let found, pick, tries, raf = 0, dots, chord, view, autoT = 0;

  // ---------- the curve ----------
  const setView = () => {
    const small = svg.clientWidth < 560, W = small ? 360 : 900, H = small ? 440 : 600, k = small ? 303 : 382;
    if (view?.W === W) return false;
    const f = (x, y) => [x / (x + k), y / (x + k)], q = PTS.map((p) => f(...p)), lo = Math.min(...q.map((p) => p[0])), hi = Math.max(...q.map((p) => p[0])), top = Math.max(...q.map((p) => p[1])), pad = small ? 26 : 44;
    view = { W, H, r: small ? 9 : 13, p: (x, y) => { const [a, b] = f(x, y); return [pad + (a - lo) / (hi - lo) * (W - 2 * pad), H / 2 - b / top * (H / 2 - pad)]; } }; return true;
  };
  const curve = (a, b, n) => { const up = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * (i / n) ** 2, y = Math.sqrt(Math.max(0, x * (x + 256) * (x + 81))); up.push([x, y]); } return up; };
  const drawBoard = () => {
    svg.innerHTML = ''; svg.setAttribute('viewBox', `0 0 ${view.W} ${view.H}`); const { p } = view, path = (l) => l.map(([x, y], i) => (i ? 'L' : 'M') + p(x, y).map((v) => v.toFixed(1)).join()).join('');
    const a = curve(-256, -168.5, 60), b = curve(-81, -168.5, 60).reverse(), egg = a.concat(b), oval = egg.concat(egg.slice().reverse().map(([x, y]) => [x, -y])), arm = curve(0, 2400, 160), open = arm.slice().reverse().map(([x, y]) => [x, -y]).concat(arm);
    el('path', { d: path(oval) + 'Z', class: 'curve' }); el('path', { d: path(open), class: 'curve' });
    chord = el('line', { class: 'chord' }); chord.style.display = 'none';
    dots = PTS.map(([x, y], i) => { const [cx, cy] = p(x, y), g = el('g', { class: 'dot', role: 'button', 'data-i': i }); el('circle', { cx, cy, r: view.r * 2.1, class: 'hit' }, g); el('circle', { cx, cy, r: view.r }, g); return g; });
    paint();
  };
  const paint = () => {
    dots.forEach((g, i) => { const on = found.has(i); g.classList.toggle('on', on); g.classList.toggle('pick', i === pick); g.setAttribute('tabindex', on ? 0 : -1); g.setAttribute('aria-hidden', !on); g.setAttribute('aria-label', `Dot at ${PTS[i].join(', ')}`); g.setAttribute('aria-pressed', i === pick); });
    $('.score').innerHTML = found.size < 15 ? `<b>${found.size}</b> of 15 dots found` : '<b>15</b> of 15. That’s all of them.'; $('.auto').hidden = found.size === 15;
  };
  const say = (t) => { $('.play .note').innerHTML = t; };
  const line = (i, j, done) => {
    const a = view.p(...PTS[i]), b = view.p(...PTS[j]), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L], far = 1400;
    chord.style.display = ''; const t0 = performance.now(); cancelAnimationFrame(raf);
    const step = (t) => { const k = calm.matches ? 1 : ease(Math.min(1, (t - t0) / 420)); chord.setAttribute('x1', a[0] - u[0] * far * k); chord.setAttribute('y1', a[1] - u[1] * far * k); chord.setAttribute('x2', b[0] + u[0] * far * k); chord.setAttribute('y2', b[1] + u[1] * far * k); if (k < 1) raf = requestAnimationFrame(step); else done(); };
    raf = requestAnimationFrame(step);
  };
  const join = (i, j) => {
    tries++; pick = -1; paint();
    line(i, j, () => {
      const t = third(i, j);
      if (t < 0) say('Straight up. Lines like this never come back. They all meet at the dot at infinity, and that one counts too.');
      else if (t === i || t === j) say('This one just grazes a dot you already have.');
      else if (found.has(t)) say(found.size === 15 ? 'And you’re back at a dot you know. Every line does that now. There’s no way out.' : 'You’ve been there. Try another pair.');
      else { found.add(t); found.add(twin(t)); dots[t].classList.add('new'); dots[twin(t)].classList.add('new'); say(found.size === 15 ? `${tries} line${tries > 1 ? 's' : ''}, and you’ve found every dot there is. Draw as many more as you like. You’ll never leave these.` : t === twin(t) ? 'A new dot.' : 'A new dot, and its mirror image comes free.'); }
      paint();
    });
  };
  const tap = (i) => { clearTimeout(autoT); if (!found.has(i)) return; if (pick < 0) { pick = i; paint(); say('Now pick another.'); } else if (pick === i) { pick = -1; paint(); say(''); } else join(pick, i); };
  const reset = () => { clearTimeout(autoT); cancelAnimationFrame(raf); found = new Set(START); pick = -1; tries = 0; say(''); if (chord) chord.style.display = 'none'; dots?.forEach((g) => g.classList.remove('new')); if (dots) paint(); };
  const auto = () => { const have = [...found]; for (const i of have) for (const j of have) { const t = i < j ? third(i, j) : -1; if (t >= 0 && !found.has(t)) { join(i, j); autoT = setTimeout(auto, calm.matches ? 300 : 1050); return; } } };
  svg.addEventListener('click', (e) => { const g = e.target.closest('.dot'); if (g) tap(+g.dataset.i); });
  svg.addEventListener('keydown', (e) => { const g = e.target.closest('.dot'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(+g.dataset.i); } });
  $('.auto').addEventListener('click', () => { clearTimeout(autoT); pick = -1; auto(); }); $('.reset').addEventListener('click', reset);
  reset(); const ro = new ResizeObserver(() => { if (setView()) drawBoard(); }); setView(); drawBoard(); ro.observe(svg);

  // ---------- the 11-hour clock ----------
  const clock = $('.clock'), seat = {}; PTS.forEach(([x, y], i) => { seat[mod(x) + ',' + mod(y)] = i; });
  clock.innerHTML = Array.from({ length: 121 }, (_, k) => { const x = k % 11, y = 10 - (k / 11 | 0), i = seat[x + ',' + y]; return i === undefined ? '<i></i>' : `<button data-i="${i}" style="--d:${i}" aria-label="Seat ${x}, ${y}: the dot ${PTS[i].join(', ')}"></button>`; }).join('');
  const sit = (e) => { const b = e.target.closest('button'); if (!b) return; clock.querySelectorAll('.at').forEach((o) => o.classList.remove('at')); b.classList.add('at'); const [x, y] = PTS[+b.dataset.i], why = (n) => (n >= 0 && n < 11 ? `${n} stays ${n}` : `${minus(n)} lands on ${mod(n)}`); $('.seats .note').innerHTML = `This is the dot <b>(${minus(x)}, ${minus(y)})</b>. On the 11-hour clock, ${why(x)}${x === y ? '' : ` and ${why(y)}`}.`; };
  clock.addEventListener('click', sit); clock.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') sit(e); });
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.35 }); io.observe(clock); io.observe($('.cards'));

  // ---------- numbers that run away: y² = x(x + 625)(x + 16), from the dot (-500, 5500) ----------
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; }, fr = (n, d) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
  const sub = (a, b) => fr(a[0] * b[1] - b[0] * a[1], a[1] * b[1]), mul = (a, b) => fr(a[0] * b[0], a[1] * b[1]), div = (a, b) => fr(a[0] * b[1], a[1] * b[0]), I = (n) => [BigInt(n), 1n];
  const G = [I(-500), I(5500)], list = [G]; let P = G;
  for (let n = 2; n <= 7; n++) { const [x, y] = P, l = n === 2 ? div(sub(sub(mul(I(3), mul(x, x)), mul(I(-1282), x)), I(-10000)), mul(I(2), y)) : div(sub(G[1], y), sub(G[0], x)), X = sub(sub(sub(mul(l, l), I(641)), x), G[0]); P = [X, sub(mul(l, sub(x, X)), y)]; list.push(P); }
  $('.boom').innerHTML = list.map(([[n, d]]) => `<li>${minus(n)}${d === 1n ? '' : `<span> / ${d}</span>`}</li>`).join('');

  $('.show').addEventListener('click', () => stackUp([5, 7, 1, 1, 5, 7, 7, 1, 5]));
  return () => { ro.disconnect(); io.disconnect(); clearTimeout(autoT); cancelAnimationFrame(raf); };
}
