# Homepage documentation

This directory documents the Nur Wachid homepage: a React + Vite single-page app with a scroll-driven portfolio world and a blog backed by the Go `blog-api`.

## Contents

| Document | What it covers |
| --- | --- |
| [Architecture](./architecture.md) | Runtime shape, entrypoints, live vs unused modules |
| [Development](./development.md) | Local setup, scripts, environment variables, API proxy |
| [Routing](./routing.md) | Path routes, world hash, client navigation |
| [Homepage world](./homepage.md) | `PortfolioWorld` and the scroll-world engine |
| [Blog](./blog.md) | Listing, article pages, markdown mapping, UI states |
| [Blog API client](./blog-api.md) | Envelope, endpoints, mapping, caches, known API limits |
| [SEO and theme](./seo-and-theme.md) | Head tags, sitemap plugin, light/dark theme |
| [Testing](./testing.md) | Vitest unit tests, Playwright e2e, API mock |
| [Source map](./source-map.md) | File-by-file index of `src/` and root config |

## What the app is

- `/` is the portfolio world. The URL is kept at `/#/world`.
- `/blog` lists published posts from the blog API.
- `/blog/:slug` renders one published post.
- `/privacy` is the privacy page.
- `/policy` is the site policy page.
- Any other path shows a not-found page.

The browser talks to the blog API at `/api/v1`. In development and preview, Vite proxies `/api` to `http://127.0.0.1:8080`.

## Start here

1. Read [Development](./development.md) to run the app and the API.
2. Read [Architecture](./architecture.md) for the module layout.
3. Use [Source map](./source-map.md) when you need a specific file.
