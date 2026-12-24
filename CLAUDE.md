# drew2apps-site

drew2apps.com: **Drew's Desk** (his research questions as 3D toys, one page each, in `desk/`). All 15 toys have a page. There is no About page, blog or footer: Drew wants just the desk. Read README.md first.

- The apps moved to strobi.dev (repo `strobi-site`) in Oct 2026. Don't add apps here; link to strobi.dev instead.
- Keep EosLog and Strobi business content off this site.
- Plain HTML/CSS/JS, no framework. `build.mjs` copies the site to `dist/` and writes the desk pages and sitemap.
  - `npm run build` (writes `dist/`, which is gitignored) · `npm run dev` (build + serve locally)
- Keep `/privacy/` working: app store listings may point to it.
- `_redirects` keeps old `/apps/...`, `/trace` and `/stampede` links pointing at strobi.dev. Don't break them.
- Deploy: Cloudflare Pages builds every push to `main`. Use `[skip ci]` for docs-only commits.
- Desk pages: each one looks different on purpose, ends on Drew Blue (`#568391`), and has no "not peer-reviewed" or "how sure am I" notes. Space pages use the Apollo-style font (Jost).
- UI changes: mock-ups first, then build.
