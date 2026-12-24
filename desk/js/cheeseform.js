// The cheeses themselves: ten shapes with a piece cut out, and one material that paints rind, paste, veins and holes.
import * as THREE from 'three';

const TAU = Math.PI * 2;
// outline points: x, z, outward x, outward z. `cut` marks edges that show the inside.
function sector(r, gap, n) {
  const p = [], cut = [], from = gap / 2, span = TAU - gap;
  for (let i = 0; i <= n; i++) { const a = from + span * i / n; p.push([Math.cos(a) * r, Math.sin(a) * r, Math.cos(a), Math.sin(a)]); cut.push(false); }
  cut[n] = true; p.push([0, 0, 0, 0]); cut.push(true);
  return { p, cut };
}
function ring(r, n) { const p = []; for (let i = 0; i < n; i++) { const a = TAU * i / n; p.push([Math.cos(a) * r, Math.sin(a) * r, Math.cos(a), Math.sin(a)]); } return { p, cut: p.map(() => false) }; }
function corner(p, cx, cz, r, a0, n = 4) { for (let i = 0; i <= n; i++) { const a = a0 + Math.PI / 2 * i / n; p.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r, Math.cos(a), Math.sin(a)]); } }
function square(w, d, r, bite) { // a rounded rectangle with one corner cut away
  const p = [], c = bite; corner(p, w - r, d - r, r, 0); corner(p, -w + r, d - r, r, Math.PI / 2); corner(p, -w + r, -d + r, r, Math.PI);
  const from = p.length; p.push([w - c, -d, 0, -1], [w - c, -d + c, 0, 0], [w, -d + c, 1, 0]);
  return { p, cut: p.map((_, i) => i === from || i === from + 1) };
}
function slab(w, d, r) { const p = [], from = 10; corner(p, -w + r, d - r, r, Math.PI / 2); corner(p, -w + r, -d + r, r, Math.PI); p.push([w, -d, 0, -1], [w, d, 0, 1]); return { p, cut: p.map((_, i) => i === from) }; }
function heart(s, n) {
  const p = [], at = (t) => [16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))].map((v) => v * s);
  for (let i = 0; i < n; i++) { const t = TAU * (i + 0.5) / n, a = at(t), b = at(t + 0.01), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; p.push([a[0], a[1] + 0.03, -dz / l, dx / l]); }
  return { p, cut: p.map(() => false) };
}

// levels: [height, scale, push outwards]. The sides join one level to the next; the first and last are capped.
function solid({ p, cut }, levels, capPart = 0) {
  const pos = [], nor = [], part = [], N = p.length, L = levels.length;
  const area = p.reduce((s, a, i) => { const b = p[(i + 1) % N]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), flip = area > 0;
  const at = (i, l) => { const [x, z, nx, nz] = p[i], [y, s, o] = levels[l]; return [x * s + nx * o, y, z * s + nz * o]; };
  const R = Math.max(...p.map((q) => Math.hypot(q[0], q[1])));
  const slope = levels.map((_, l) => { const a = levels[Math.max(0, l - 1)], b = levels[Math.min(L - 1, l + 1)], dr = (b[1] - a[1]) * R + (b[2] - a[2]), dy = b[0] - a[0], q = Math.hypot(dr, dy) || 1; return [dy / q, -dr / q]; });
  const norm = (i, l) => { const [, , nx, nz] = p[i], [h, v] = slope[l]; return [nx * h, v, nz * h]; };
  const tri = (a, b, c, na, nb, nc, k) => { if (flip) { [b, c] = [c, b];[nb, nc] = [nc, nb]; } pos.push(...a, ...b, ...c); nor.push(...na, ...nb, ...nc); part.push(k, k, k); };
  for (let i = 0; i < N; i++) for (let l = 0; l < L - 1; l++) {
    const j = (i + 1) % N, a = at(i, l), b = at(j, l), c = at(j, l + 1), d = at(i, l + 1);
    let na, nb, nc, nd, k = 0;
    if (cut[i]) { const mid = levels.length >> 1, u = at(i, mid), v = at(j, mid), dx = v[0] - u[0], dz = v[2] - u[2], q = Math.hypot(dx, dz) || 1, s = flip ? 1 : -1; na = nb = nc = nd = [dz / q * s, 0, -dx / q * s]; k = 1; } else { na = norm(i, l); nb = norm(j, l); nc = norm(j, l + 1); nd = norm(i, l + 1); }
    tri(a, b, c, na, nb, nc, k); tri(a, c, d, na, nc, nd, k);
  }
  for (const l of [0, L - 1]) {
    const pts = p.map((_, i) => at(i, l)), up = [0, l ? 1 : -1, 0];
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(pts.map((q) => new THREE.Vector2(q[0], q[2])), [])) {
      const cross = (pts[b][0] - pts[a][0]) * (pts[c][2] - pts[a][2]) - (pts[b][2] - pts[a][2]) * (pts[c][0] - pts[a][0]), good = l ? cross < 0 : cross > 0;
      for (const v of good ? [a, b, c] : [a, c, b]) { pos.push(...pts[v]); nor.push(...up); part.push(l ? capPart : 0); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(part, 1));
  return g;
}
const bevel = (h, b) => [[0, 1, -b], [b * 0.35, 1, -b * 0.25], [b, 1, 0], [h - b, 1, 0], [h - b * 0.35, 1, -b * 0.25], [h, 1, -b]];
const round = (R, n, squash = 1, low = -1) => Array.from({ length: n + 1 }, (_, i) => { const t = low + (0.985 - low) * i / n, y = Math.sin(t * Math.PI / 2); return [(y - Math.sin(low * Math.PI / 2)) * R * squash, Math.max(0.05, Math.cos(t * Math.PI / 2)), 0]; });

function join(...gs) { const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['part', 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(gs.flatMap((o) => [...o.attributes[k].array]), n)); return g; }
function bowl(n) { // a glazed bowl (part 2) with a heap of fresh cheese in it (part 1)
  const pot = solid(ring(0.42, n), [[0, 0.5, 0], [0.03, 0.55, 0], [0.09, 0.78, 0], [0.18, 0.95, 0], [0.25, 1, 0], [0.265, 0.99, 0], [0.265, 0.94, 0]]), heap = solid(ring(0.39, n), [[0.24, 1, 0], [0.275, 0.94, 0], [0.32, 0.78, 0], [0.36, 0.52, 0], [0.385, 0.25, 0], [0.39, 0.06, 0]]);
  pot.attributes.part.array.fill(2); heap.attributes.part.array.fill(1); return join(pot, heap);
}
// 0 wheel 1 drum 2 log 3 pyramid 4 ball 5 heart 6 block 7 square 8 pear 9 small round 10 cone 11 thin disc 12 bowl 13 barrel. Each stands on y = 0 and fits a unit cell.
export function shapes(fine = false) {
  const n = fine ? 90 : 30, m = fine ? 26 : 8;
  const log = solid(ring(0.19, n), bevel(0.8, 0.03), 1); log.rotateZ(-Math.PI / 2); log.translate(-0.4, 0.19, 0);
  return [
    solid(sector(0.45, 0.95, n), bevel(0.25, 0.06)),
    solid(sector(0.36, 1.1, n), bevel(0.52, 0.045)),
    log,
    solid(square(0.37, 0.37, 0.03, 0.3), [[0, 1, 0], [0.02, 1, 0], [0.4, 0.5, 0], [0.42, 0.47, 0]]),
    solid(sector(0.37, 1.1, n), round(0.37, m, 0.94, -0.82)),
    solid(heart(0.0265, fine ? 90 : 30), bevel(0.24, 0.05)),
    solid(slab(0.43, 0.27, 0.03), bevel(0.32, 0.025)),
    solid(square(0.37, 0.37, 0.07, 0.3), bevel(0.22, 0.04)),
    solid(sector(0.31, 1, n), [[0, 0.3, 0], [0.03, 0.62, 0], [0.12, 0.93, 0], [0.24, 1, 0], [0.38, 0.86, 0], [0.48, 0.5, 0], [0.53, 0.27, 0], [0.57, 0.34, 0], [0.63, 0.44, 0], [0.69, 0.38, 0], [0.72, 0.12, 0]]),
    solid(sector(0.4, 1, n), bevel(0.23, 0.07)),
    solid(sector(0.37, 1, n), [[0, 0.9, 0], [0.04, 1, 0], [0.16, 0.92, 0], [0.32, 0.66, 0], [0.44, 0.38, 0], [0.5, 0.2, 0], [0.53, 0.17, 0], [0.57, 0.15, 0], [0.59, 0.05, 0]]),
    solid(sector(0.47, 0.85, n), bevel(0.13, 0.035)),
    bowl(n),
    solid(sector(0.4, 1.05, n), [[0, 0.9, 0], [0.03, 0.96, 0], [0.12, 1.01, 0], [0.24, 1.04, 0], [0.36, 1.01, 0], [0.45, 0.96, 0], [0.48, 0.9, 0]]),
  ];
}

const NOISE = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float eyes(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),q=g+vec3(h3(i+g),h3(i+g+7.),h3(i+g+13.))*.6+.2-f;d=min(d,length(q)-.2-.22*h3(i+g+3.));}return d;}`;
// aPaste: colour inside. aLook: veins, 1 ash line or 2 holes, how blotchy the rind is, a seed. aMore: rind pattern, bits (1 inside 2 on the rind). aBit: their colour.
export function cheeseMaterial(detail = 1) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.62 }), D = detail > 1;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float part;attribute vec3 aPaste;attribute vec4 aLook;attribute vec2 aMore;attribute vec3 aBit;varying float vPart;varying vec3 vPaste;varying vec4 vLook;varying vec2 vMore;varying vec3 vBit;varying vec3 vP;varying vec3 vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPart=part;vPaste=aPaste;vLook=aLook;vMore=aMore;vBit=aBit;vP=position;vN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform mat3 normalMatrix;varying float vPart;varying vec3 vPaste;varying vec4 vLook;varying vec2 vMore;varying vec3 vBit;varying vec3 vP;varying vec3 vN;${NOISE}
      float bits(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z);if(h3(i+g+5.)<.45)continue;vec3 q=g+vec3(h3(i+g),h3(i+g+7.),h3(i+g+13.))*.7+.15-f;d=min(d,length(q)-.12-.2*h3(i+g+3.));}return d;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q=vP+vLook.w*9.; float b=n3(q*7.)*.6+n3(q*17.)*.4, side=1.-smoothstep(.45,.75,abs(vN.y)), turn=atan(vP.z,vP.x);
      vec3 rind=diffuseColor.rgb*mix(1.,.5+b*1.0,vLook.z);
      rind=mix(rind,vec3(.93,.92,.86),vLook.z*.45*smoothstep(.58,.76,n3(q*5.+4.)));
      if(vMore.x>.5){ float k=0.;
        if(vMore.x<1.5) k=.22*(sin(vP.x*${D ? '150.' : '70.'})*sin((vP.z+vP.y)*${D ? '150.' : '70.'})*.5+.5);
        else if(vMore.x<2.5){ float z=abs(fract(turn*7.)-.5)*.05; k=side*.55*smoothstep(.45,.6,abs(fract((vP.y+z)*26.)-.5)*2.)+(1.-side)*.3*smoothstep(.5,.8,abs(sin(vP.x*42.))); }
        else if(vMore.x<3.5){ float c=n3(q*3.4); k=.55*smoothstep(.06,.0,abs(fract(c*5.)-.5))+.35*smoothstep(.1,.02,abs(fract(turn*5.+c)-.5)); }
        else if(vMore.x<4.5){ float w=abs(n3(q*vec3(16.,22.,16.)+n3(q*9.)*2.)-.5); k=.24*smoothstep(.12,.0,w); }
        else if(vMore.x<5.5) k=side*.6*smoothstep(.55,.75,abs(sin(vP.y*62.)));
        else { vec2 g=fract(vec2(turn*13.,vP.y*34.))-.5; k=side*.6*(1.-smoothstep(.16,.26,length(g)))*step(.35,h3(floor(vec3(turn*2.6,vP.y*7.,1.)))); }
        rind*=1.-k; }
      vec3 inside=vPaste*(.96+.08*n3(q*${D ? '30.' : '12.'}));
      if(vLook.x>.5){float w=n3(q*9.)+.4*n3(q*31.),a=abs(n3(q*${D ? '8.' : '4.6'}+w*1.7)-.5),t=smoothstep(${D ? '.085,.01' : '.11,.03'},a)*smoothstep(.36,.52,n3(q*${D ? '6.' : '4.'}+2.)); inside=mix(inside,vec3(.085,.19,.2),t*.88); rind=mix(rind,vec3(.2,.3,.29),t*.18);}
      if(vLook.y>1.5){float e=eyes(q*${D ? '6.' : '5.'}); inside*=mix(.55,1.,smoothstep(-.12,.03,e)); }
      else if(vLook.y>.5) inside=mix(inside,vec3(.13,.14,.17),(1.-smoothstep(.006,.013,abs(vP.y-.122-(n3(q*9.)-.5)*.02)))*.92);
      if(vMore.y>.5){float e=bits(q*${D ? '19.' : '11.'}),t=1.-smoothstep(-.02,.05,e); if(vMore.y<1.5) inside=mix(inside,vBit,t); else {rind=mix(rind,vBit,t*.95);} }
      diffuseColor.rgb=vPart>1.5?mix(vec3(.05,.17,.31),vec3(.75,.82,.84),smoothstep(.2,.215,vP.y)):vPart>.5?inside:rind;`)
      .replace('#include <normal_fragment_maps>', D ? `#include <normal_fragment_maps>
      if(vLook.y>1.5&&vPart>.5&&vPart<1.5){vec3 o=(vP+vLook.w*9.)*6.;float e=eyes(o);if(e<.03){vec3 gr=vec3(eyes(o+vec3(.03,0,0))-e,eyes(o+vec3(0,.03,0))-e,eyes(o+vec3(0,0,.03))-e)/.03;normal=normalize(normal-(normalMatrix*gr)*.75*smoothstep(.03,-.03,e));}}` : '#include <normal_fragment_maps>');
  };
  return m;
}

// ---------- what each cheese looks like, from its listed rind and colour ----------
const PASTE = [['blue-grey', '#efeee4'], ['green', '#b9c97a'], ['red', '#d9604a'], ['pink', '#f3b7a8'], ['orange', '#f38a1f'], ['brown', '#b57438'], ['golden', '#f5b52e'], ['pale yellow', '#ffe08a'], ['straw', '#f6dc8c'], ['yellow', '#ffcc3d'], ['ivory', '#fbeecb'], ['cream', '#fdebc0'], ['white', '#fffaf0'], ['blue', '#f4f1e4']];
const BY_KIND = { 0: '#f6f1e0', 1: '#fdf0cc', 8: '#f3d67c', 13: '#ffc23d', 11: '#fffaf0', 12: '#fffaf0', 14: '#f3e2bd' };
const pick = (a, h) => a[h % a.length];
export function looks(c, kind, h) { // c: a cheese from the data
  const n = c.name.toLowerCase(), { rind, colour } = c, [shape, size, mySkin, myInside, pattern, extra] = c.form;
  const inside = myInside || (PASTE.find(([k]) => colour.includes(k)) || [0, BY_KIND[kind] || '#fbe3a0'])[1];
  let skin = null, blot = 0.45;
  if (/ash coated/.test(rind)) { skin = '#77757a'; blot = 0.8; }
  else if (/leaf/.test(rind)) { skin = '#6f7436'; blot = 0.6; }
  else if (/wax/.test(rind)) { skin = kind === 6 ? '#f0b01e' : '#ecd79c'; blot = 0; }
  else if (/washed/.test(rind)) skin = pick(['#e2812f', '#d96b2c', '#eb9a45'], h);
  else if (/bloomy/.test(rind) || (/mold/.test(rind) && kind !== 0)) { skin = '#f3ecdc'; blot = 0.14; }
  else if (/cloth/.test(rind)) skin = '#c9ae7e';
  else if (/natural/.test(rind) && !/^(10|11|12|13|14)$/.test(kind)) { skin = pick(['#c39a58', '#a98357', '#b9a27c', '#8f7355', '#d3ab62'], h); blot = 0.75; }
  else if (kind === 1) { skin = '#f3ecdc'; blot = 0.14; } else if (kind === 2) skin = '#e2812f'; else if (kind === 0) { skin = '#d9cfb2'; blot = 0.6; }
  else { skin = inside; blot = 0.06; }
  if (mySkin) { skin = mySkin; blot = /wax/.test(rind) ? 0 : shape === 4 || shape === 6 || shape === 12 ? 0.1 : 0.4; if (kind === 0) blot = 0.6; }
  return { inside, skin, blot, size, pattern, extra, bit: c.bit ? c.bit[1] : 0, bitColor: c.bit ? c.bit[2] : '#000000', vein: kind === 0 && !/white stilton/.test(n) ? 1 : 0 };
}
// Several cheeses of one shape, each with its own colours. `repaint` reuses the same mesh for other cheeses.
const EXTRA = { aPaste: 3, aLook: 4, aMore: 2, aBit: 3 }, tint = new THREE.Color();
export function repaint(o, list) {
  const a = o.geometry.attributes;
  list.forEach((c, n) => {
    const l = c.look, j = (c.h % 97) / 97 * 0.08 - 0.04; o.setColorAt(n, tint.set(l.skin).offsetHSL(j * 0.1, 0, j * 0.6)); tint.set(l.inside).toArray(a.aPaste.array, n * 3);
    a.aLook.array.set([l.vein, l.extra, l.blot, (c.h % 1000) / 1000], n * 4); a.aMore.array.set([l.pattern, l.bit], n * 2); tint.set(l.bitColor).toArray(a.aBit.array, n * 3);
  });
  for (const k in EXTRA) a[k].needsUpdate = true; o.instanceColor.needsUpdate = true;
}
export function dress(geo, list, mat) {
  const N = list.length; for (const k in EXTRA) geo.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(N * EXTRA[k]), EXTRA[k]));
  const o = new THREE.InstancedMesh(geo, mat, N); o.frustumCulled = false; repaint(o, list); return o;
}
// Turned so the cut faces you. `t` from 0 to 1 varies it a little.
export const facing = (shape, t) => (shape === 3 || shape === 7 ? -Math.PI / 2 : shape === 2 || shape === 6 ? 0.15 : shape === 5 || shape === 12 ? 0.7 : -0.55) - 0.75 * t;
