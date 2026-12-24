// Every cheese with its facts worked out: what it looks like, how old it gets, what sets it apart, and how to find it.
import { KINDS, COUNTRIES, AREAS, SETS, ROWS } from './cheesedata.js';
import { NOTES } from './cheesenotes.js';
import { looks } from './cheeselook.js';
import { SIZE } from './cheesesize.js';
import { CAST } from './cheesecast.js';
import { DNA, SPECIES } from './cheesedna.js';

export const fold = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/ø/g, 'o').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
export const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const words = (t) => t.replace(/, ([^,]*)$/, ' and $1');
export const num = (n) => n.toLocaleString('en-US');
const split = (s) => s.split(', ').filter(Boolean);
const FOLK = { France: 'french', Italy: 'italian', Spain: 'spanish', Greece: 'greek', Netherlands: 'dutch holland', Switzerland: 'swiss', 'United States': 'american usa', England: 'english british', Scotland: 'scottish british', Wales: 'welsh british', Ireland: 'irish', Germany: 'german', Denmark: 'danish', Norway: 'norwegian', Sweden: 'swedish', Portugal: 'portuguese', Mexico: 'mexican', India: 'indian', Turkey: 'turkish', Canada: 'canadian', Australia: 'australian', Austria: 'austrian', Belgium: 'belgian', Finland: 'finnish', Poland: 'polish', Cyprus: 'cypriot' };
export const C = ROWS.map((r, i) => {
  const [name, slug, milk, lands, kind, found, set, raw, type, rind, texture, colour, flavour, aroma, region, alias, form, bit, wrap, lo, hi, fame] = r, h = hash(name);
  const live = set < 0 ? [] : SETS[set][0].split(' ').map((k) => [k.replace('~', ''), k.endsWith('~')]);
  const c = { i, name, slug, id: slug || fold(name).replace(/ /g, '-'), key: fold(name), milk, lands, kind, found, set, raw, type, rind, colour, texture: split(texture), flavour: split(flavour), aroma: split(aroma), region, alias, form, shape: form[0], bit, wrap, lo, hi, note: NOTES[slug], fame: fame || 999, h, live, has: new Set(live.map((l) => l[0])) };
  c.more = ' ' + fold([alias, region, lands.map((l) => COUNTRIES[l] + ' ' + (FOLK[COUNTRIES[l]] || '') + ' ' + AREAS[l]).join(' '), KINDS[kind]].join(' ')); c.look = looks(c, kind, h); return c;
});
export const byId = new Map(C.map((c) => [c.id, c]));
const MILKS = ['cow’s', 'goat’s', 'sheep’s', 'buffalo', 'yak, camel or moose'], SHORT = ['cow', 'goat', 'sheep', 'buffalo', 'yak or camel'];
export const milks = (c) => MILKS.filter((_, i) => c.milk >> i & 1);
export const milkShort = (c) => (c.milk === 32 ? 'no milk' : SHORT.filter((_, i) => c.milk >> i & 1).slice(0, 2).join(' + '));
export const milkOf = (c) => (c.milk === 32 ? 'Nuts, no milk' : c.milk === 0 ? 'Milk not listed' : c.milk === 1 ? 'Cow' : c.milk === 2 ? 'Goat' : c.milk === 4 ? 'Sheep' : c.milk === 8 ? 'Buffalo' : c.milk === 16 ? 'Yak, camel, moose' : 'Mixed milks');
export const landOf = (c) => (c.lands.length ? AREAS[c.lands[0]] || COUNTRIES[c.lands[0]] : 'Country not listed');
export const landShort = (c) => (c.lands.length ? COUNTRIES[c.lands[0]] : '');

// ---------- measured DNA: which species, how much, and whose crowd is closest ----------
const crowd = new Map();
for (const [id, [n, part, ...l]] of Object.entries(DNA)) {
  const c = byId.get(id), by = {}; for (const [s, v] of l) { const k = SPECIES[s][1]; if (k) by[k] = (by[k] || 0) + v; }
  c.dna = { n, part, by, list: l.map(([s, v]) => [SPECIES[s][0], v, SPECIES[s][1]]) }; crowd.set(c, new Map(l.map(([s, v]) => [s, v])));
  c.live.sort((a, b) => (by[b[0]] || 0) - (by[a[0]] || 0));
}
// a cheese earns its own page with DNA readings, or a study of its own that found at least three kinds of microbe.
// Versions of one cheese that share a study (Gorgonzola dolce, piccante) would only repeat each other.
{ const seen = new Set(), known = C.filter((c) => c.dna).map((c) => c.name);
  for (const c of [...C].sort((a, b) => (b.note ? 1 : 0) - (a.note ? 1 : 0) || a.name.length - b.name.length)) {
    c.page = !!c.dna || (c.found === 2 && c.live.length > 2 && !seen.has(c.set) && !known.some((n) => c.name.includes(n)) && !c.name.includes('Parmigiano'));
    if (c.found === 2) seen.add(c.set);
  } }
export const overlap = (a, b) => { const x = crowd.get(a), y = crowd.get(b); let s = 0; if (x && y) for (const [k, v] of x) s += Math.min(v, y.get(k) || 0); return s; };
// only cheeses tested in the same place, inside or rind, can be compared fairly
export const twins = (c, n = 3) => (c.dna ? [...crowd.keys()].filter((o) => o !== c && o.dna.part === c.dna.part).map((o) => [overlap(c, o), o]).sort((a, b) => b[0] - a[0]).slice(0, n) : []);
// ---------- pages of their own: microbes measured in at least five cheeses, and pairs with a reading for both ----------
export const holds = (k) => C.filter((c) => c.dna?.by[k] >= 1).sort((a, b) => b.dna.by[k] - a.dna.by[k]);
export const bugSlug = (k) => CAST[k][0].toLowerCase().replace(/[^a-z]+/g, '-');
export const BUGS = Object.keys(CAST).filter((k) => holds(k).length > 4);
export const VERSUS = [['brie-de-meaux', 'camembert-de-normandie', 'brie-vs-camembert'], ['stilton', 'roquefort', 'stilton-vs-roquefort'], ['gorgonzola', 'roquefort', 'gorgonzola-vs-roquefort'], ['parmesan', 'grana-padano', 'parmesan-vs-grana-padano'], ['parmesan', 'pecorino-romano', 'parmesan-vs-pecorino-romano'], ['gouda', 'edam', 'gouda-vs-edam'], ['comte', 'emmental', 'comte-vs-emmental']].map(([a, b, slug]) => ({ a: byId.get(a), b: byId.get(b), slug }));

// for a cheese nobody has tested: the tested one of the same type that it has most in common with
const COUSIN = { jarlsberg: 'emmental', 'le-gruyere-aop': 'comte' }; // where the listing alone would pick a worse match
export const tested = (c) => { if (COUSIN[c.id]) return byId.get(COUSIN[c.id]); const bits = (o) => [...o.texture, ...o.flavour, ...o.aroma]; return [...crowd.keys()].filter((o) => o.kind === c.kind && o !== c).map((o) => [bits(c).filter((w) => bits(o).includes(w)).length + (o.milk === c.milk ? 2 : 0) + (o.lands.some((l) => c.lands.includes(l)) ? 2 : 0) + (o.note ? 1 : 0) + c.live.filter(([k]) => o.dna.by[k] >= 5).length * 2, o]).sort((a, b) => b[0] - a[0] || a[1].fame - b[1].fame)[0]?.[1]; };
export const testNote = (c) => `DNA from ${c.dna.n === 1 ? 'one sample' : `${c.dna.n} samples`}${{ c: ', taken from the inside, so the rind’s own crowd is mostly missing', r: ' of the rind', w: '' }[c.dna.part]}. ${c.live.some(([k]) => !(c.dna.by[k] >= 1)) ? 'Any without a number were found by other studies, or came in under 1%. ' : ''}Moulds hardly show up in this kind of test${c.kind === 0 ? ', even the blue one' : ''}.`;
export const pct = (v) => (v < 1 ? 'under 1%' : `${Math.round(v)}%`);

// ---------- age ----------
const AGES = ['Eaten fresh', 'Under 3 months', '3 to 6 months', '6 to 12 months', 'A year or more', 'Age not listed'];
export const ageBand = (c) => (c.lo ? (c.lo < 10 ? 0 : c.lo < 88 ? 1 : c.lo < 178 ? 2 : c.lo < 360 ? 3 : 4) : /^(11|12)$/.test(c.kind) ? 0 : 5);
export const ageOf = (c) => AGES[ageBand(c)];
const span = (d) => { const [n, w] = d < 14 ? [d, 'day'] : d < 84 ? [Math.round(d / 7), 'week'] : d < 700 ? [Math.round(d / 30.4), 'month'] : [Math.round(d / 36.5) / 10, 'year']; return [n, n === 1 ? w : w + 's']; };
export function ageText(c) {
  if (!c.lo) return ageBand(c) === 0 ? 'Eaten fresh' : '';
  const [a, u] = span(c.lo); if (c.hi < 0) return `At least ${a} ${u}`; if (!c.hi) return `About ${a} ${u}`;
  const [b, v] = span(c.hi); return a === b && u === v ? `About ${a} ${u}` : u.replace(/s$/, '') === v.replace(/s$/, '') ? `${a} to ${b} ${v}` : `${a} ${u} to ${b} ${v}`;
}

// ---------- what sets it apart from the others of its type ----------
const MANY = ['blues', 'white-rinded cheeses', 'washed-rind cheeses', 'natural-rind cheeses', 'pecorino types', 'cheddar types', 'gouda types', 'Swiss-style cheeses', 'Parmesan types', 'stretched cheeses', 'brined cheeses', 'fresh cheeses', 'whey cheeses', 'processed cheeses', 'plant cheeses', 'soft, plain cheeses', 'firm, plain cheeses'];
const DULL = new Set('smooth mild subtle pleasant clean aromatic rich pronounced rustic full-flavored close dense compact open strong fresh soft firm crunchy ripe soft-ripened'.split(' '));
const NOUN = new Set(['caramel', 'burnt caramel', 'butterscotch', 'umami', 'licorice', 'mushroom', 'lanoline', 'pecan', 'whiskey', 'raw nut']);
const kin = KINDS.map((_, k) => C.filter((c) => c.kind === k)), tally = new Map(), common = new Map();
for (const c of C) for (const f of ['flavour', 'texture', 'aroma']) for (const w of c[f]) { const k = c.kind + f + w; tally.set(k, (tally.get(k) || 0) + 1); if (f !== 'texture') common.set(w, (common.get(w) || 0) + 1); }
export const rare = (list) => list.slice().sort((a, b) => DULL.has(a) - DULL.has(b) || (common.get(a) || 0) - (common.get(b) || 0));
export const tasteOf = (c) => rare(c.flavour.length ? c.flavour : c.aroma).slice(0, 2).join(', ');
const WRAP = { ash: 'It’s coated in ash.', leaves: 'It comes wrapped in leaves.', hay: 'It’s aged in hay or straw.', cloth: 'It’s wrapped in cloth while it ages.', wine: 'It’s soaked in wine or grape skins.', beer: 'It’s washed in beer or cider.', coffee: 'It’s rubbed with coffee or cocoa.', paprika: 'It’s rubbed with paprika.', honey: 'There’s honey on it.', 'olive oil': 'It’s rubbed with olive oil or kept in it.', bark: 'It’s wrapped in bark.' };
export function apart(c) {
  const all = kin[c.kind], N = all.length, many = MANY[c.kind], out = [];
  if (c.form[5] === 1) out.push([0, 'There’s a line of ash through the middle.']);
  if (c.bit) out.push([0.001, c.bit[1] === 1 ? `There’s ${c.bit[0] === 'fruit' ? 'fruit' : c.bit[0]} mixed through it.`.replace('There’s peppercorns', 'There are peppercorns').replace(/There’s (herbs|chillies|truffles|chives|nuts|cranberries|olives)/, 'There are $1') : `The outside is covered in ${c.bit[0]}.`]);
  if (c.wrap) out.push([0.002, WRAP[c.wrap]]);
  const say = { flavour: (w) => (NOUN.has(w) ? 'tastes of ' : 'tastes ') + w, aroma: (w) => (NOUN.has(w) ? 'smells of ' : 'smells ') + w, texture: (w) => 'is ' + w }, plural = { flavour: 'do', aroma: 'do', texture: 'are' };
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  for (const f in say) {
    const best = c[f].filter((w) => !DULL.has(w)).map((w) => [tally.get(c.kind + f + w), w]).sort((a, b) => a[0] - b[0])[0];
    if (best && best[0] / N < 0.22) out.push([best[0] / N, best[0] === 1 ? `It’s the only one of the ${N} ${many} here that ${say[f](best[1])}.` : `It ${say[f](best[1])}. Only ${best[0]} of the ${N} ${many} here ${plural[f]}.`]);
  }
  if (c.milk && c.milk !== 32) { const n = all.filter((o) => o.milk === c.milk).length; if (n / N < 0.2) out.push([n / N, n === 1 ? `It’s the only one of the ${N} ${many} here made from ${words(milks(c).join(', '))} milk.` : `It’s made from ${words(milks(c).join(', '))} milk, like only ${n} of the ${N} ${many} here.`]); }
  if (c.lands.length === 1) { const n = all.filter((o) => o.lands.includes(c.lands[0])).length; if (n === 1 && N > 15) out.push([0.004, `It’s the only one of the ${N} ${many} here from ${landShort(c).replace(/^(United|Netherlands|Czech|Philipp)/, 'the $1')}.`]); }
  if (c.lo) { const l = all.filter((o) => o.lo), older = l.filter((o) => o.lo < c.lo).length / l.length; if (l.length > 9 && older > 0.85) out.push([1 - older, `It’s aged longer than most ${many}.`]); else if (l.length > 9 && c.lo < 90) { const y = l.filter((o) => o.lo > c.lo).length / l.length; if (y > 0.85) out.push([1 - y, `It’s ready sooner than most ${many}.`]); } }
  if (c.form[5] === 2 && c.kind !== 7) out.push([0.05, 'It has holes.']);
  return out.sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => cap(x[1]));
}
const near = new Map();
export function like(c) {
  if (!near.has(c)) { const f = new Set([...c.flavour, ...c.texture]); near.set(c, C.filter((o) => o !== c && o.kind === c.kind).map((o) => { let n = 0; for (const w of [...o.flavour, ...o.texture]) if (f.has(w)) n++; return [n + (o.milk === c.milk ? 0.8 : 0) + (o.found === 2 ? 0.5 : 0) + (o.fame < 999 ? 0.9 : 0), o]; }).sort((a, b) => b[0] - a[0]).slice(0, 4).map((x) => x[1])); }
  return near.get(c);
}

// ---------- find by taste ----------
const has = (c, ...w) => w.some((x) => c.flavour.includes(x) || c.aroma.includes(x));
export const FINDER = [
  ['Tastes', true, [['Milky', (c) => has(c, 'buttery', 'creamy', 'milky', 'mild')], ['Sweet', (c) => has(c, 'sweet', 'caramel', 'burnt caramel', 'butterscotch')], ['Fruity', (c) => has(c, 'fruity', 'floral')], ['Nutty', (c) => has(c, 'nutty', 'pecan', 'raw nut')], ['Tangy', (c) => has(c, 'tangy', 'acidic', 'citrusy', 'lemony', 'sour', 'tart')], ['Salty', (c) => has(c, 'salty')], ['Earthy', (c) => has(c, 'earthy', 'mushroomy', 'mushroom', 'grassy', 'herbaceous', 'herbal', 'vegetal', 'woody')], ['Strong', (c) => has(c, 'sharp', 'strong', 'pungent', 'full-flavored', 'piquant', 'spicy', 'stinky')], ['Smoky', (c) => has(c, 'smokey')], ['Meaty', (c) => has(c, 'meaty', 'savory', 'umami', 'garlicky')]]],
  ['Feels', true, [['Creamy', (c) => c.texture.includes('creamy')], ['Crumbly', (c) => c.texture.some((w) => /crumbly|flaky|brittle/.test(w))], ['Firm', (c) => c.texture.some((w) => /firm|dense|compact/.test(w))], ['Runny', (c) => c.texture.some((w) => /runny|gooey|spreadable/.test(w))], ['Springy', (c) => c.texture.some((w) => /springy|elastic|supple|chewy|stringy/.test(w))], ['Gritty', (c) => c.texture.some((w) => /grainy|crystalline/.test(w))]]],
  ['Milk', false, [['Cow', (c) => c.milk & 1], ['Goat', (c) => c.milk & 2], ['Sheep', (c) => c.milk & 4], ['Buffalo', (c) => c.milk & 8], ['No milk', (c) => c.milk === 32]]],
  ['Age', false, AGES.slice(0, 5).map((t, n) => [t, (c) => ageBand(c) === n])],
];

// ---------- search: name first, then other names, region and country, then near misses ----------
function off(a, b, max) { // letters that differ, up to max
  if (Math.abs(a.length - b.length) > max) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const q = [i]; let low = i; for (let j = 1; j <= b.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); low = Math.min(low, q[j]); } if (low > max) return 9; p = q; }
  return p[b.length];
}
export function search(text) {
  const t = fold(text); if (!t) return { list: [], fuzzy: false }; const bits = t.split(' ');
  const rank = (c) => (c.key === t ? 0 : c.key.startsWith(t) ? 1 : (' ' + c.key).includes(' ' + t) ? 2 : c.key.includes(t) ? 3 : c.more.includes(' ' + t) ? 4 : bits.every((b) => c.key.includes(b) || c.more.includes(' ' + b)) ? 5 : 9);
  const go = (f) => C.map((c) => [f(c), c]).filter((x) => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].fame - b[1].fame || b[1].found - a[1].found || a[1].key.length - b[1].key.length).map((x) => x[1]);
  const exact = go(rank); if (exact.length > 2 || t.length < 4) return { list: exact, fuzzy: false };
  const max = t.length > 7 ? 2 : 1, miss = (c) => { let best = off(t, c.key, max); for (const w of (c.key + ' ' + c.more).split(' ')) if (w.length > 3) best = Math.min(best, off(t, w, max)); return best; };
  return { list: [...new Set([...exact, ...go(miss)])], fuzzy: !exact.length };
}
// lets the long names break where a reader would
export const soft = (s) => s.replace(/(?<=[a-z])(bacillus|bacterium|coccus|bacter|opsis|myces|genococcus)/g, '&shy;$1');

// "14 in across and 3 in tall, about 6.5 lb (36.5 by 2.7 cm, 2.9 kg)"
const inch = (cm) => { const v = cm / 2.54; return v < 3 ? String(Math.round(v * 4) / 4).replace(/^0?\.25$/, '¼').replace(/^0?\.5$/, '½').replace(/^0?\.75$/, '¾').replace('.25', '¼').replace('.5', '½').replace('.75', '¾').replace(/^0$/, '⅛') : String(Math.round(v)); };
const heavy = (kg) => { const oz = kg * 35.274; return oz < 1.5 ? '' : oz < 15 ? `${Math.round(oz)} oz` : `${kg * 2.2046 < 10 ? +(kg * 2.2046).toFixed(1) : Math.round(kg * 2.2046)} lb`; };
export function sizeOf(c) {
  const z = SIZE[c.id]; if (!z) return ''; const [d, kg, sure, form] = z, n = (v) => +v.toFixed(1), w = heavy(kg), flat = d.length === 3;
  const main = flat ? `${inch(d[0])} by ${inch(d[1])} in and ${inch(d[2])} in tall` : form === 'log' ? `${inch(d[0])} in long and ${inch(d[1])} in thick` : `${inch(d[0])} in across and ${inch(d[1])} in tall`;
  return `${sure ? '' : 'Roughly '}${main}${w ? `, about ${w}` : ''} (${d.map(n).join(' by ')} cm${kg >= 0.05 ? `, ${kg < 1 ? `${Math.round(kg * 1000)} g` : `${n(kg)} kg`}` : ''})`;
}
