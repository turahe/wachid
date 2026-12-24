# Routing

Routing is the Next.js App Router. File paths under `app/` map to URLs.

## Route table

| Path          | File                       |
| ------------- | -------------------------- |
| `/`           | `app/page.tsx`             |
| `/blog`       | `app/blog/page.tsx`        |
| `/blog/:slug` | `app/blog/[slug]/page.tsx` |
| `/privacy`    | `app/privacy/page.tsx`     |
| `/policy`     | `app/policy/page.tsx`      |
| anything else | `app/not-found.tsx`        |

An unknown article slug uses `app/blog/[slug]/not-found.tsx`. Unexpected render errors use `app/error.tsx`. Blog listing and article segments also have `loading.tsx` files.

## World hash

On `/` only, `keepWorldHash` forces the hash to `#/world`, unless the hash is already `#/world` or `#sw-top`. Blog paths do not get that hash.

The homepage skip link uses `#sw-top`. The brand link uses `#/world`.

## Client navigation

`BlogLink` uses Next.js `Link` for same-origin paths.

## Search query

`app/blog/page.tsx` reads `?q=` and `?category=` on the server and seeds the listing. Typing or changing a category filters the already loaded articles in the browser and rewrites the query string with `router.replace`.

## Refresh and back/forward

Blog URLs are real server routes. Refresh, back, and forward request those routes again. Playwright covers listing ↔ article history in `e2e/blog.spec.ts`.
