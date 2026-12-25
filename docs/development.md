# Development

## Requirements

- Node.js 27 (`v27.0.0-alpha.0.4.0`, pinned in `.nvmrc`) and npm
- The homepage Next.js server on `$PORT` when set, otherwise Next.js auto port (default `3000`, then the next free port)
- The blog API on `http://127.0.0.1:8080` if you want live posts

Start the app with `npm run dev` when a server is not already running. The Next scripts preload `scripts/node27-headers.cjs` so Node 27 request headers stay compatible with Next.js 16.

## Scripts

| Command             | Purpose                               |
| ------------------- | ------------------------------------- |
| `npm run dev`       | Next.js dev server                    |
| `npm run build`     | Production build                      |
| `npm run pages:build` | Static export to `out/` for Cloudflare Workers |
| `npm run deploy`    | Build `out/` and run `wrangler deploy` |
| `npm run start`     | Serve the production build            |
| `npm run preview`   | Same as `start`                       |
| `npm run format`    | Format with oxfmt                     |
| `npm run test:unit` | Vitest, single run                    |
| `npm run test:e2e`  | Playwright against the Next.js server |
| `npm test`          | Vitest watch mode                     |

## Environment

| Variable                   | Default                  | Used by                                                                                                                                   |
| -------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`                     | unset                    | Next.js server and Playwright `baseURL`. Unset in `next dev` lets Next.js pick 3000 or the next free port. Playwright defaults to `3000`. |
| `allowedDevOrigins`        | `127.0.0.1`              | Lets Playwright load Next.js dev assets from `127.0.0.1`                                                                                  |
| `NEXT_PUBLIC_SITE_URL`     | `http://127.0.0.1:$PORT` | Canonical metadata, sitemap, robots. `$PORT` is the bound port after Next.js starts.                                                      |
| `NEXT_PUBLIC_BLOG_API_URL` | `/api/v1`                | Browser blog client and media URLs                                                                                                        |
| `BLOG_API_URL`             | unset                    | Optional absolute server fetch base                                                                                                       |
| `BLOG_API_ORIGIN`          | `http://127.0.0.1:8080`  | Server fetch origin and `/api` rewrite target                                                                                             |

Leave `NEXT_PUBLIC_BLOG_API_URL` unset for local work so browser requests stay same-origin and the rewrite can forward them. Server renders call the blog API origin directly.

## Blog API locally

The homepage expects the Go API from `/mnt/mydisk/Repo/blog-api`.

Typical local boot for that repo:

```bash
# in blog-api
make docker-up
make docker-seed
```

Public reads used by this app:

- `GET /health/live`
- `GET /api/v1/posts`
- `GET /api/v1/posts/:slug`
- `GET /api/v1/posts/:slug/seo-meta`
- `GET /api/v1/categories`
- `GET /api/v1/users/:id`

Next.js rewrites `/api` to the blog API, so the browser can call `/api/v1/posts` on the homepage port. Direct browser calls to port 8080 need `CORS_ORIGINS` on the API to include the homepage origin.

Only published posts appear on `/blog`. An empty API produces the empty listing state, not the old mock articles.

## Production hosting notes

Local `npm run build` still produces a Node server app. Cloudflare Workers hosts the static export in `out/`. `wrangler.jsonc` points `assets.directory` at that folder, so `npx wrangler deploy` uploads the site. Build first with `npm run pages:build`, or use `npm run deploy`.

The GitHub Action in `.github/workflows/cloudflare-pages.yml` deploys `main` with `wrangler deploy` and uploads pull request versions with `wrangler versions upload`.

Repository secrets:

| Secret                   | Purpose                                         |
| ------------------------ | ----------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`   | Token with Account → Workers Scripts → Edit     |
| `CLOUDFLARE_ACCOUNT_ID`  | Cloudflare account ID                           |

Repository variables:

| Variable                      | Default                     | Purpose                                              |
| ----------------------------- | --------------------------- | ---------------------------------------------------- |
| `BLOG_API_ORIGIN`             | required                    | Public blog API origin used while generating HTML    |
| `NEXT_PUBLIC_BLOG_API_URL`    | `$BLOG_API_ORIGIN/api/v1`   | Browser blog API base. The Worker has no `/api` rewrite. |
| `NEXT_PUBLIC_SITE_URL`        | required                    | Canonical URLs, sitemap, and robots                  |

The sitemap lists `/`, `/blog`, published article URLs, `/privacy`, and `/policy`. Article HTML is generated at build time, so a new post appears after the next deploy.
