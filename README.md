# drew2apps.com

**Drew's Desk**: the questions Drew Carlson is working on, as 3D toys you can push around and open. Plus **Thoughts**, a simple blog, and an About page.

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

Plain HTML, CSS and JavaScript. No framework. `build.mjs` copies the site into `dist/`, writes the desk pages, and turns the Markdown posts in `content/posts/` into the blog, an RSS feed and a sitemap.

```sh
npm install
npm run build   # writes dist/
npm run dev     # builds, then serves dist/ locally
```

Cloudflare Pages runs `npm run build` on every push to `main` and publishes `dist/`.

## Stampede (early test)

Stampede moved to strobi.dev/stampede/ along with its Pages Function and D1 database binding. drew2apps.com/stampede redirects there.

## Writing a post

Add a file to `content/posts/`, named like `2026-10-13-my-post-title.md`:

```md
---
title: My post title
date: 2026-10-13
description: One line for the post list and link previews.
draft: true
---

The post, in Markdown.
```

Remove `draft: true` (or set it to `false`) to publish. The part of the filename after the date becomes the URL: `drew2apps.com/blog/my-post-title/`.
