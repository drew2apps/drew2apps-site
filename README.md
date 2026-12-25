# drew2apps.com

**Drew's Desk**: the questions Drew Carlson is working on, as 3D toys you can push around and open. The only other pages are the 404 page and `/privacy/`, which nothing links to but the app store listings may.

| Address | Page | Code |
|---|---|---|
| `/` | The desk | `desk/js/hub.js` |
| `/magic-squares/` | Nine squares, one total | `desk/js/magic.js` |
| `/gravity-lens/` | How many copies of one light can gravity make? | `desk/js/lens.js` |
| `/saturn/` | Saturn won't give a straight answer | `desk/js/saturn.js` |
| `/police-telegram/` | What did the police wire say? | `desk/js/wire.js` |
| `/cheese/` | What's living in your cheese? | `desk/js/cheese.js` |

Toys without a page yet link to their paper (`MORE` in `desk/js/hub.js`). To add a page, follow the note above `IDEAS` in `build.mjs`.

- Drew Blue is `#568391`. Every page ends on it. Each page has its own colors and typeface.
- 3D uses [three.js](https://threejs.org) (r188, minified, in `desk/lib/`). Fonts are self-hosted in `desk/fonts/`. Nothing loads from another site.
- Link preview pictures are in `assets/og/`.

The apps moved to strobi.dev in October 2026 (code in github.com/strobidev/strobi-site). `_redirects` sends the old `/apps/...`, `/trace` and `/stampede` links there.

## How it's built

Plain HTML, CSS and JavaScript. No framework. `build.mjs` copies the site into `dist/`, and writes the desk pages and a sitemap.

```sh
npm install
npm run build   # writes dist/
npm run dev     # builds, then serves dist/ locally
```

Cloudflare Pages runs `npm run build` on every push to `main` and publishes `dist/`.

## Stampede (early test)

Stampede moved to strobi.dev/stampede/ along with its Pages Function and D1 database binding. drew2apps.com/stampede redirects there.

The Thoughts blog and the About page were taken down on 22 December 2026 (they are in the git history; one unpublished draft is still in `content/posts/`).

## The toy pages

Each page is `desk/js/<name>.js`, with its own colours and typeface in `desk/css/<name>.css` (the four oldest pages are styled in `desk/desk.css`). Facts, names and numbers come from the paper each page links to.

| Page | File | Where the data comes from |
|---|---|---|
| `/knotted-shell/` | `shell.js`, `shellform.js`, `shelldata.js` | `knotted-cones` repo: `certificate/cone_48.json` (the 9.2° shell) and `search/results` (its one hidden line, and the 9.4° search). Angles are the paper's ball-swept ones. The icing (`pour.js`) is Figure 1 of Zenodo 25586624, `pouring-knots` repo |
| `/cheese/` | `cheese.js` (board, galleries, search), `cheesebook.js` (facts worked out: what sets each apart, ages, search, taste finder), `cheesepanel.js` (one cheese, and two side by side), `cheesedive.js` (cutting it open, turning it and the close-up, from ready-made pictures), `cheesetiny.js` (the microbes, in 3D), `cheesepic.js` and `cheesepics.js` (which picture is whose), `cheesesize.js` (real sizes, with where they came from), `cheesethumb.js` (card pictures), `cheeseform.js` (the 3D cheese on the home page), `cheesenotes.js` (lines on the famous ones, and the pairs), `cheesecast.js` (the microbes), `cheesemix.js` (the board's DNA view: map, vat, challenges, `#mix=` links), `cheeselab.js` (four cheeses followed over time), `cheeselook.js` (what each looks like, no 3D), `cheesedata.js` and `cheesedna.js` (generated) | cheese.com facts through github.com/dmi3kno/cheese and TidyTuesday 2024-06-04; measured DNA shares from MetaCheeseDB (github.com/magliulo/metacheesedb, matched by name in `content/cheese/dna.py`; no formal licence, cite it); microbes from PubMed papers, matched by hand in `content/cheese/docs.py`. "Found" means a paper tested that cheese; "usual" is by type, rules in `content/cheese/emit.py`. Shapes, colours, coatings and ages: `content/cheese/traits.py`, a hand-checked table for the famous ones, then the listing's own words, then one plain shape per type (never random). In the lab only Danbo's shares are measured; for the other three the order and timing are The best-studied cheeses also get a plain page each, `/cheese/<name>/`, from `content/cheese/pages.mjs`; so do 18 microbes (`/cheese/microbes/<name>/`) and 7 pairs (`/cheese/brie-vs-camembert/`), listed as `BUGS` and `VERSUS` in `cheesebook.js`. Run `content/cheese/pictures.mjs` when a new page needs its picture or preview card. |
| `/perfect-box/` | `box.js`, `floors.js` | `perfect-cuboid-census` repo: `base_census_100.jsonl`, `second_step_open_100.txt`, `peschmann_comparison.txt` |
| `/hidden-star/` | `dwarf.js` | Zenodo 25200271, Table 2 (companion-kinematics fit). The path is computed from it and gives the paper's closest approach, 0.18 on 10 October 2018 |
| `/code-198/` | `seal.js` | Zenodo 25199787, sections 2 and 3 |
| `/agent-13/` | `agent.js` | Zenodo 25540854, sections 3 and 5.1 (the fifteen test points) |
| `/cipher-wheel/` | `disk.js` | Zenodo 25199166. The 1895 cipher signs are rebuilt from the solved text; the 1877 ones are as sent |
| `/war-ledgers/` | `ledger.js` | Zenodo 25199729 (v1.1 counts by year, v1.3 readings) |
| `/beggars-poem/` | `bowl.js` | Zenodo 25199585, sections 2 to 5 |
| `/lord-lyons/` | `ruler.js` | Zenodo 25311463, sections 3 and 4. Words in dark ink on the ruler are placed by spelling, so they are approximate |
| `/one-cable/` | `cable.js` | Zenodo 25224729: the 85 groups and the best alignment against Castelnau's text |

## The short answers

`gists.mjs` has a short plain answer for each toy. The build puts it at the bottom of the page as real HTML, so search engines and AI tools that don't run JavaScript can read it. When a result changes, change it there too.

## Paper pages

Google Scholar doesn't index Zenodo, so `/papers/<slug>/` has the abstract, the PDF and the tags Scholar reads. To add one: put the PDF at `papers/<slug>/<slug>.pdf` (5 MB at most) and list it in `papers.mjs` (`toy`, `code`, `heading`, `license` and `supplement` are optional; set `shared` when several papers have one DOI, so Scholar doesn't merge them; the withdrawn KMT-2024-BLG-1157 paper is left out on purpose). `SEARCH_TITLES` in `gists.mjs` holds the page titles that search results show. The toy's page links to its papers; the desk itself doesn't.

## The magic squares proof

- `desk/js/ratios.js`: the remainder tests, and the 425 ratios they leave with how each one was ruled out. It comes from `docs/CENSUS_TABLE.md` in the Lean repo.
- `desk/js/proof.js`: the playable proof for the ratio 4 to 3 (the curve, the 11-hour clock, the last check) and how the rest fell.

## Updates show up right away

Browsers keep code files for four hours, so the build puts the desk's JavaScript and CSS at a new address each time they change (`desk/js-<hash>/`, `desk/desk-<hash>.css`). Edit the files in `desk/` as usual.
