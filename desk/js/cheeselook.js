// What each cheese looks like, from its listed rind and colour. No 3D in here, so build.mjs can read it too.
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
