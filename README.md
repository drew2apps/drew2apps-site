# drew2apps.com

**Drew's Desk**: the questions Drew Carlson is working on, as 3D toys you can push around and open. The only other pages are the 404 page and `/privacy/`, which nothing links to but the app store listings may.

| Address | Page | Code |
|---|---|---|
| `/` | The desk | `desk/js/hub.js` |
| `/magic-squares/` | Nine squares, one total | `desk/js/magic.js` |
| `/gravity-lens/` | How many copies of one light can gravity make? | `desk/js/lens.js` |
| `/saturn/` | Saturn won't give a straight answer | `desk/js/saturn.js` |
| `/police-telegram/` | What did the police wire say? | `desk/js/wire.js` |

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

## The magic squares proof

- `desk/js/ratios.js`: the remainder tests, and the 425 ratios they leave with how each one was ruled out. It comes from `docs/CENSUS_TABLE.md` in the Lean repo.
- `desk/js/proof.js`: the playable proof for the ratio 4 to 3 (the curve, the 11-hour clock, the last check) and how the rest fell.

## Updates show up right away

Browsers keep code files for four hours, so the build puts the desk's JavaScript and CSS at a new address each time they change (`desk/js-<hash>/`, `desk/desk-<hash>.css`). Edit the files in `desk/` as usual.
