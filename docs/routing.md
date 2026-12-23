# Routing

Routing is custom. There is no React Router. `App` reads `window.location.pathname` and re-renders when history changes.

## Route table

`parseRoute` in `src/router/routes.ts`:

| Path | Route |
| --- | --- |
| `/` | `{ name: 'world' }` |
| `/blog` | `{ name: 'blog' }` |
| `/blog/:slug` | `{ name: 'article', slug }` |
| `/privacy` | `{ name: 'privacy' }` |
| `/policy` | `{ name: 'policy' }` |
| anything else | `{ name: 'missing' }` |

Trailing slashes are stripped. The article slug is URI-decoded.

## World hash

On `/` only, `keepWorldHash` forces the hash to `#/world`, unless the hash is already `#/world` or `#sw-top`. Blog paths do not get that hash.

The homepage skip link uses `#sw-top`. The brand link uses `#/world`.

## Client navigation

`navigate(to)` in `src/router/navigation.ts`:

1. `history.pushState`
2. dispatch `popstate` so `App` re-reads the route
3. `window.scrollTo(0, 0)`

`BlogLink` intercepts unmodified left clicks on same-origin paths that start with `/`. Modified clicks (meta, ctrl, shift, alt, non-primary button) keep the native anchor behavior.

`App` also listens to `hashchange`, which matters on the world page.

## Search query

`BlogPage` seeds the search box from `?q=` on first render. Later typing updates React state only; it does not rewrite the query string.

## Refresh and back/forward

Because blog URLs are real paths, refresh, back, and forward work as long as the host returns the SPA shell for those paths. Playwright covers listing ↔ article history in `e2e/blog.spec.ts`.
