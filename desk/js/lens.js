import * as THREE from 'three';
import { stage, home, clamp } from './kit.js';
import ALL from './records.js';

// Lenses that reach the limit of 5N-1 images: N = 1 (textbook), 2 (exact), 3 (exact).
const A2 = Math.pow(0.75, 0.25);
const RECORD = { 1: { g: 0.5, v: 2.15, st: [[0, 0, 1]] }, 2: { g: 1 / Math.sqrt(3), v: 2.1, st: [[-A2, 0, 1], [A2, 0, 1]] }, 3: { g: 0.63379594, v: 2.2, st: [[0, 0, 1], [-1.83854426, 0, 0.90452611], [1.83854426, 0, 0.90452611]] } };

const FRAG = `precision highp float;varying vec2 vU;uniform vec2 half_,src,sh;uniform vec3 st[3];uniform int n;uniform float g,size,time;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 stars(vec2 p,float k,float px){vec2 q=p*k,i=floor(q),f=fract(q)-.5;float r=h1(i);if(r<.80)return vec3(0.);vec2 o=(vec2(h1(i+7.),h1(i+13.))-.5)*.6;float s=.035+.075*pow(h1(i+3.),5.);float d=length(f-o),w=max(px*k,.004);float a=1.-smoothstep(s-w,s+w,d);vec3 c=r>.965?vec3(1.,.55,.42):r>.92?vec3(1.,.87,.56):vec3(.80,.96,.96);return c*a*(.35+.65*h1(i+5.));}
void main(){
  vec2 z=((vU-sh)*2.-1.)*half_,w=vec2(z.x*(1.-g),z.y*(1.+g));
  for(int i=0;i<3;i++){if(i>=n)break;vec2 d=z-st[i].xy;w-=st[i].z*d/(dot(d,d)+1e-7);}
  float px=length(vec2(dFdx(w.x),dFdy(w.y)))+1e-6;px=min(px,.4);
  vec3 c=vec3(.012,.155,.185);
  float neb=ns(w*1.3+4.)*.6+ns(w*3.1)*.4;c+=vec3(.0,.085,.085)*smoothstep(.45,.9,neb);
  c+=stars(w,4.2,px)+stars(w+31.7,8.5,px)*.75;
  // the light being copied: a small spiral
  vec2 s=(w-src)/size;float r=length(s),an=atan(s.y,s.x);
  if(r<3.){float arm=.5+.5*cos(2.*(an-time*.12)+5.2*log(r+.09));float gr=ns(s*7.);float disk=exp(-r*1.25)*(.30+1.15*pow(arm,2.2)*(.6+.8*gr));float core=exp(-r*r*7.);
    float a=clamp(disk*1.5+core,0.,1.)*(1.-smoothstep(2.2,3.,r));vec3 k=mix(vec3(1.,.34,.27),vec3(1.,.72,.45),clamp(core*1.6+arm*.25,0.,1.));k=mix(k,vec3(1.,.98,.88),smoothstep(.45,1.,core));k=mix(k,vec3(.55,.95,.98),step(.74,gr)*step(.35,r)*.6);c=mix(c,k,a);}
  for(int i=0;i<3;i++){if(i>=n)break;float d=length(z-st[i].xy);c=mix(c,vec3(1.,.99,.93),1.-smoothstep(.040,.048,d));c+=vec3(.9,.95,.8)*.010/(d*d+.012)*smoothstep(.5,.0,d);}
  gl_FragColor=vec4(c,1.);}`;

function images({ g, st, bx, by }) {
  const out = [];
  for (let i = -32; i <= 32; i++) for (let j = -32; j <= 32; j++) {
    let x = i * 0.13 + 0.0013, y = j * 0.13 + 0.0017, ok = false;
    for (let t = 0; t < 40; t++) {
      let fx = x - g * x - bx, fy = y + g * y - by, Br = -g, Bi = 0, bad = false;
      for (const [px, py, m] of st) { const dx = x - px, dy = y - py, r = dx * dx + dy * dy; if (r < 1e-18) { bad = true; break; } fx -= m * dx / r; fy -= m * dy / r; const q = r * r; Br += m * (dx * dx - dy * dy) / q; Bi += m * 2 * dx * dy / q; }
      if (bad) break; const J = 1 - Br * Br - Bi * Bi; if (Math.abs(J) < 1e-14) break;
      const ux = (fx - (Br * fx + Bi * fy)) / J, uy = (fy - (Bi * fx - Br * fy)) / J; x -= ux; y -= uy;
      if (!(Math.abs(x) + Math.abs(y) < 60)) break; if (ux * ux + uy * uy < 1e-22) { ok = true; break; }
    }
    if (ok && !out.some(([a, b]) => Math.hypot(a - x, b - y) < 1e-4)) out.push([x, y]);
  }
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

export default function mount(root) {
  root.innerHTML = `${home}<div class="lens">
    <section class="deep"><div class="holder"></div><div class="marks" aria-hidden="true"></div>
      <h1>How many copies of one light can gravity make?</h1>
      <p class="how">Drag the galaxy. Drag the stars too.</p>
      <div class="tally" role="status"><b></b><span></span></div>
      <div class="deck">
        <fieldset><legend>Stars bending the light</legend><div class="nums">${[1, 2, 3].map((n) => `<button data-n="${n}">${n}</button>`).join('')}</div></fieldset>
        <label for="pull">Sideways pull<input id="pull" type="range" min="0" max="0.9" step="0.005"></label>
        <label for="big">Size of the galaxy<input id="big" type="range" min="0.05" max="0.4" step="0.005" value="0.13"></label>
        <button class="rec">Go for the record</button></div></section>
    <section class="l-why"><h2>It’s all the same galaxy</h2><div><p>Every star here bends the light passing near it. So light from the galaxy can reach you by several roads at once, and each road shows you another copy.</p><p>There’s a ceiling. With N stars and a pull from the side, you can never see more than 5N − 1 copies. Jin An and Wyn Evans worked that out in 2006, and Lee and Makarov proved the ceiling can always be touched.</p><p>Their proof didn’t come with a lens you could point at. I wanted to see one. The arrangements behind “Go for the record” are mine: exact ones for two and three stars, and checked ones for every number up to 45.</p></div></section>
    <section class="l-rec end"><div class="l-say"><h2>Every record up to 45</h2><p>These are the real layouts. The trick is a pebble: a star a hundred million times lighter, dropped right beside a copy. That one copy turns into six.</p>
      <label for="many">Slide to add stars<input id="many" type="range" min="2" max="45" step="1" value="6"></label><p class="count" role="status"></p></div>
      <figure class="loupe"><canvas></canvas><figcaption>One pebble, seen 10,000 times closer</figcaption></figure>
      <canvas class="strip" role="img" aria-label="Map of the chosen layout: big stars in white, copies of the galaxy in coral, pebbles ringed. Tap a pebble to look closer."></canvas>
      <p class="out"><a href="https://doi.org/10.5281/zenodo.25311584">Read the paper</a><a href="https://github.com/drew2apps/maximal-shear-lenses">See the code and proofs</a><a href="/hidden-star/">Next: a star in hiding</a></p></section></div>`;
  const $ = (q) => root.querySelector(q), holder = $('.holder'), marks = $('.marks'), pull = $('#pull'), big = $('#big');
  const s = stage(holder, { shadows: false, env: false });
  const U = { half_: { value: new THREE.Vector2(2, 2) }, src: { value: new THREE.Vector2() }, sh: { value: new THREE.Vector2() }, st: { value: [0, 1, 2].map(() => new THREE.Vector3()) }, n: { value: 2 }, g: { value: 0.5 }, size: { value: 0.13 }, time: { value: 0 } };
  s.scene.add(Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthTest: false, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAG })), { frustumCulled: false }));
  s.camera = new THREE.Camera();
  const S = { n: 2, g: 0, st: [], bx: 0, by: 0 };
  const off = () => (s.w > 700 ? [0, -0.045] : [0, -0.04]); // slide the picture so it clears the words
  let vh = 1.75;
  const toPx = (x, y) => { const [ox, oy] = off(); return [(x / U.half_.value.x + 1) / 2 * s.w + ox * s.h, (1 - y / U.half_.value.y) / 2 * s.h + oy * s.h]; };
  const toZ = (px, py) => { const [ox, oy] = off(); return [((px - ox * s.h) / s.w * 2 - 1) * U.half_.value.x, (1 - (py - oy * s.h) / s.h * 2) * U.half_.value.y]; };
  const draw = () => {
    const im = images(S), lim = 5 * S.n - 1; U.n.value = S.n; U.g.value = S.g; U.src.value.set(S.bx, S.by); S.st.forEach((p, i) => U.st.value[i].set(...p)); pull.value = S.g;
    $('.tally b').textContent = im.length; $('.tally span').textContent = im.length === lim ? `copies. With ${S.n === 1 ? 'one star' : S.n + ' stars'}, that’s the most there can ever be.` : `copies. The most possible here is ${lim}.`;
    $('.tally').classList.toggle('max', im.length === lim);
    marks.innerHTML = im.map(([x, y], i) => { const [a, b] = toPx(x, y); return `<i style="transform:translate(${a.toFixed(1)}px,${b.toFixed(1)}px)">${i + 1}</i>`; }).join('');
    root.querySelectorAll('[data-n]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.n === S.n));
  };
  const record = (n) => { const r = RECORD[n]; S.n = n; S.g = r.g; S.st = r.st.map((p) => p.slice()); S.bx = S.by = 0; vh = r.v; s.onSize(s.w, s.h); };
  s.onSize = (w, h) => { const need = { 1: 1.75, 2: 2.75, 3: 3.5 }[S.n], hy = Math.max(vh, need / (w / h)); U.half_.value.set(hy * w / h, hy); const [ox, oy] = off(); U.sh.value.set(ox * h / w, -oy); draw(); };
  s.onFrame = (dt, t) => { U.time.value = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : t; };
  let hold = null; const el = marks;
  const spot = (e) => { const b = holder.getBoundingClientRect(); return toZ(e.clientX - b.left, e.clientY - b.top); };
  el.addEventListener('pointerdown', (e) => { const [x, y] = spot(e), near = S.st.findIndex(([a, b]) => Math.hypot(a - x, b - y) < 0.2); hold = near >= 0 ? { k: near } : { x: x - S.bx, y: y - S.by }; el.setPointerCapture(e.pointerId); el.classList.add('held'); });
  el.addEventListener('pointermove', (e) => { const [x, y] = spot(e); if (!hold) { el.style.cursor = S.st.some(([a, b]) => Math.hypot(a - x, b - y) < 0.2) ? 'move' : ''; return; } if (hold.k !== undefined) { S.st[hold.k][0] = x; S.st[hold.k][1] = y; } else { S.bx = clamp(x - hold.x, -3, 3); S.by = clamp(y - hold.y, -3, 3); } draw(); });
  const end = () => { hold = null; el.classList.remove('held'); }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  $('.nums').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) record(+b.dataset.n); });
  $('.rec').addEventListener('click', () => record(S.n)); pull.addEventListener('input', () => { S.g = +pull.value; draw(); }); big.addEventListener('input', () => { U.size.value = +big.value; });
  s.w = holder.clientWidth; s.h = holder.clientHeight; record(2); S.bx = 0.05; s.start();

  // ---------- the certified records, N = 2 to 45 ----------
  const strip = $('.strip'), loupe = $('.loupe canvas'), many = $('#many'); let pick = 0, dots = [];
  const fit = (c) => { const r = Math.min(devicePixelRatio, 2), w = c.clientWidth, h = c.clientHeight, x = c.getContext('2d'); c.width = w * r; c.height = h * r; x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h); return [x, w, h]; };
  const disc = (x, a, b, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  const copy = (x, a, b, r) => { const g = x.createRadialGradient(a, b, 0, a, b, r * 2.6); g.addColorStop(0, '#fff3dc'); g.addColorStop(0.28, '#ff8a6b'); g.addColorStop(1, 'rgba(255,106,85,0)'); disc(x, a, b, r * 2.6, g); };
  const records = () => {
    const n = +many.value, [bigs, rest, tiny] = ALL[n - 1]; pick = Math.min(pick, tiny.length - 1);
    $('.count').innerHTML = `<b>${n}</b> stars <b>${5 * n - 1}</b> copies`;
    let [x, w, h] = fit(strip); const far = Math.max(...bigs.concat(rest, tiny).map((p) => Math.abs(p[0]))), k = Math.min((w / 2 - 26) / far, (h / 2 - 22) / 1.05), X = (p) => w / 2 + p[0] * k, Y = (p) => h / 2 - p[1] * k, r = clamp(k * 0.05, 2.2, 7);
    rest.forEach((p) => copy(x, X(p), Y(p), r)); bigs.forEach((p) => disc(x, X(p), Y(p), r * 1.7, '#fff'));
    dots = tiny.map((p, i) => { copy(x, X(p), Y(p), r * 1.15); x.strokeStyle = i === pick ? '#fff' : '#8fc0d0'; x.lineWidth = i === pick ? 3 : 1.5; x.beginPath(); x.arc(X(p), Y(p), r * (i === pick ? 3 : 2.2), 0, 7); x.stroke(); return [X(p), Y(p)]; });
    [x, w, h] = fit(loupe); const z = w * 0.33, t = tiny[pick]; disc(x, w / 2, h / 2, 6, '#fff'); t[2].forEach(([a, b]) => copy(x, w / 2 + a * z, h / 2 - b * z, w * 0.034));
  };
  many.addEventListener('input', records);
  strip.addEventListener('pointerdown', (e) => { const b = strip.getBoundingClientRect(); let d = 1e9; dots.forEach(([a, c], i) => { const q = Math.hypot(a - e.clientX + b.left, c - e.clientY + b.top); if (q < d) { d = q; pick = i; } }); records(); });
  const ro = new ResizeObserver(records); ro.observe(strip);
  return () => { ro.disconnect(); s.dispose(); };
}
