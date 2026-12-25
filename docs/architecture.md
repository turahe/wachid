# Architecture

The homepage is a Next.js App Router app. Pages render on the server. The scroll world stays a client island because it mounts a browser-only engine. Blog content comes from a separate Go API.

## Runtime flow

```
app/layout.tsx
  ├─ next/font (Fredoka, Titan One, JetBrains Mono)
  ├─ src/index.css
  ├─ ThemeProvider
  ├─ /                 → app/page.tsx → HomeWorld → PortfolioWorld
  ├─ /blog             → app/blog/page.tsx → BlogPage → BlogListing
  ├─ /blog/:slug       → app/blog/[slug]/page.tsx → BlogDetailPage
  ├─ /privacy          → app/privacy/page.tsx → LegalPage
  ├─ /policy           → app/policy/page.tsx → LegalPage
  └─ other             → app/not-found.tsx
```

Blog listing and article routes fetch published posts on the server and render the page UI as Server Components. Search, category filters, load-more, reading progress, share controls, theme, and the scroll world hydrate in the browser.

## Live surfaces

| Surface         | Entry                             | Data                                                |
| --------------- | --------------------------------- | --------------------------------------------------- |
| Portfolio world | `src/sections/PortfolioWorld.tsx` | Static section copy and `/scroll-world` media       |
| Blog listing    | `app/blog/page.tsx`               | `listArticles`, `listCategories` on the server      |
| Article         | `app/blog/[slug]/page.tsx`        | `getArticleBySlug`, related, adjacent on the server |
| Privacy         | `src/views/LegalPage.tsx`         | static copy in `src/views/legal.ts`                 |
| Policy          | `src/views/LegalPage.tsx`         | static copy in `src/views/legal.ts`                 |
| Missing route   | `app/not-found.tsx`               | none                                                |

## Layer map

```
app/                 App Router pages, metadata, loading, error, sitemap, robots
src/views/           blog, article, legal, and missing-page UI
src/components/blog/ blog UI pieces, including the listing client island
src/blog/            API client, server cache wrappers, markdown parser, Article mapping
src/scroll-world/    vanilla scroll-scrubbed camera engine
src/sections/        PortfolioWorld homepage
src/context/         theme state
src/seo/             site metadata constants
src/world/           homepage hash helper
src/components/      JsonLd, HomeWorld, BlogSurface
```

## Live surfaces and fixtures

The App Router mounts `PortfolioWorld`, the blog pages, the legal pages, and the missing-page view.

`src/blog/articles.ts` is fixture data for unit tests. Production blog reads go through `src/blog/server.ts`, which wraps `src/blog/api.ts`.

## Styling

- Tailwind CSS v4 is imported from `src/index.css`.
- Fonts are Titan One (display), Fredoka (body), and JetBrains Mono, loaded with `next/font/google`.
- Blog layout lives in `src/blog.css`. Setting `html[data-blog='on']` marks blog and legal surfaces.
- Theme tokens use `data-theme='dark' | 'light'` on `<html>`.

## Server config

`next.config.ts` wires:

- `@` alias to `src`
- `/api` rewrite to the blog API during local and Node hosting
- `output: 'export'` when `PAGES_STATIC_EXPORT=1`, which writes the Cloudflare Workers static files to `out/`
