// Writes looks.json for the drawing scripts: every different-looking cheese once, with the ids that share the look.
// node content/cheese/render/looks.mjs OUT.json
import fs from "node:fs"; import { C } from "../../../desk/js/cheesebook.js";
const out = {};
for (const c of C) { const l = c.look, k = [c.kind, c.shape, l.skin, l.inside, l.pattern, l.extra, l.bit && l.bit + l.bitColor, l.vein, l.blot].join("|"); (out[k] ??= { kind: c.kind, shape: c.shape, ...l, rind: c.rind, tex: c.texture.join(" "), page: 0, ids: [] }).ids.push(c.id); if (c.page) out[k].page = 1; }
fs.writeFileSync(process.argv[2], JSON.stringify({ looks: Object.values(out), order: C.map((c) => c.id), paged: C.filter((c) => c.page).map((c) => c.id) }));
