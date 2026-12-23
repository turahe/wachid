# Development

## Requirements

- Node.js 27 (`v27.0.0-alpha.0.4.0`, pinned in `.nvmrc`) and npm
- The homepage Vite server on port `8443` by default
- The blog API on `http://127.0.0.1:8080` if you want live posts

This project is often run inside Figma Make, where the Vite server is already started. Outside that environment, start it yourself.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview the production build |
| `npm run format` | Format with oxfmt |
| `npm run test:unit` | Vitest, single run |
| `npm run test:e2e` | Playwright against the Vite server |
| `npm test` | Vitest watch mode |

## Environment

| Variable | Default | Used by |
| --- | --- | --- |
| `PORT` | `8443` | Vite server and Playwright `baseURL` |
| `VITE_HOST` | `0.0.0.0` | Vite bind address |
| `VITE_PUBLIC_URL` | `/` | Asset base, canonical/sitemap base |
| `VITE_BLOG_API_URL` | `/api/v1` | Browser blog client base URL |
| `BLOG_API_ORIGIN` | `http://127.0.0.1:8080` | Vite `/api` proxy target |

`VITE_BLOG_API_URL` is read in the browser bundle. Leave it unset for local work so requests stay same-origin and the proxy can forward them.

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

Vite proxies `/api` in both `server` and `preview`, so the browser can call `/api/v1/posts` on port 8443. Direct browser calls to port 8080 need `CORS_ORIGINS` on the API to include the homepage origin.

Only published posts appear on `/blog`. An empty API produces the empty listing state, not the old mock articles.

## Production hosting notes

Blog and legal routes are History API paths. The static host must serve `index.html` for `/blog`, `/blog/:slug`, `/privacy`, and `/policy`. The sitemap lists `/`, `/blog`, `/privacy`, and `/policy`; article URLs are not generated at build time because posts live in the API.
