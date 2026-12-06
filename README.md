# singaporebuses.app

Marketing site and blog for [Singapore Buses](https://singaporebuses.app), built with [Astro](https://astro.build).

## Development

```sh
npm install
npm run dev       # http://localhost:4321 — drafts are visible here
npm run build     # type-check (astro check) + build to dist/
npm run preview   # serve the production build
```

The in-browser editor lives at `/admin` (see below). Pushing to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`
(repo **Settings → Pages → Source** must be set to **GitHub Actions**).

## Writing a blog post

The quickest way is the generator, which creates a draft and opens it in [Zed](https://zed.dev) if installed:

```sh
npm run new-post                     # prompts for title, description, tags, MD/MDX
npm run new-post -- "Route maps, reimagined" --tags "Release Notes, Tips" --mdx
```

Options: `--description "…"`, `--tags "a, b"`, `--mdx`, `--no-open`.

Or add a Markdown (`.md`) or MDX (`.mdx`) file to `src/content/blog/` by hand. The filename becomes the URL:
`src/content/blog/route-maps.md` → `/blog/route-maps`.

```md
---
title: Route maps, reimagined
description: One-sentence summary used in the post list, RSS feed, and link previews.
pubDate: 2026-12-06
updatedDate: 2026-12-10   # optional
tags: [Release Notes]      # optional; each tag gets a page at /blog/tags/<tag>
draft: true                # optional; drafts show in `npm run dev` but are not published
---

Post content…
```

In `.mdx` posts you can use components:

```mdx
import Callout from '../../components/mdx/Callout.astro';
import ScreenshotRow from '../../components/mdx/ScreenshotRow.astro';

<Callout type="tip" title="Did you know?">Text with **Markdown**.</Callout>   {/* type: note | tip | plus */}

<ScreenshotRow shots={[{ src: '/Screenshots/Dropped Screenshot 1.png', alt: 'Map view' }]} />
```

Images and other static files go in `public/` and are referenced from the site root (`/Screenshots/…`).

## Writing from an iPad (browser editor)

Open **https://singaporebuses.app/admin/** (Safari → Share → *Add to Home Screen* for an app-like icon).
It's [Sveltia CMS](https://github.com/sveltia/sveltia-cms): a visual Markdown editor that commits to this repo.

**One-time sign-in:** ignore the *Sign in with GitHub* button (that's OAuth and needs a proxy; it redirects to Netlify). Use the **Sign In Using Access Token** link instead and paste a
[fine-grained token](https://github.com/settings/personal-access-tokens/new) limited to this repository with
**Contents: Read and write**. It's stored in the browser only.

Then: **Blog posts → New post**, write, and use the **Draft** switch. Saving commits to `main`
(and deploys in about a minute); a post with Draft on is committed but not published.
Images dragged into the editor go to `public/images/blog/`.

Notes: the editor lists `.md` posts only (`.mdx` posts still work on the site, but edit them in a code editor).
The editor script is loaded from unpkg, pinned to a version in `public/admin/index.html`.

## Structure

| Path | Purpose |
| --- | --- |
| `src/pages/` | Routes: home, `privacy`, `terms`, `brand`, `blog/` |
| `src/layouts/` | `BaseLayout` (head/meta, nav, footer), `LegalLayout`, `BlogLayout` |
| `src/components/` | Nav, Footer, PageHeader, Prose, blog lists/tags, MDX components |
| `src/styles/global.css` | Design tokens (Apple HIG) and base reset |
| `src/content/blog/` | Blog posts |
| `src/consts.ts` | Site-wide strings and URLs |
| `public/` | Served as-is: icon, screenshots, `CNAME`, `app-ads.txt`, `.well-known/` |

Pages build as `privacy.html`, `blog/my-post.html`, etc. (`build.format: 'preserve'`), so GitHub Pages
serves them at both the clean URL (`/privacy`) and the legacy `.html` URL.
