# Architecture

The homepage is a client-rendered React 19 app. Vite serves it. There is no app server in this repository. Blog content comes from a separate Go API.

## Runtime flow

```
index.html
  └─ src/main.tsx
       ├─ src/index.css
       └─ src/App.tsx
            ├─ ThemeProvider
            ├─ parseRoute(pathname)
            ├─ /            → PortfolioWorld (scroll-world)
            ├─ /blog        → BlogPage
            ├─ /blog/:slug  → BlogDetailPage
            ├─ /privacy     → LegalPage (privacy)
            ├─ /policy      → LegalPage (policy)
            └─ other        → not-found page
```

`src/main.tsx` mounts `App` into `#root`. `App` owns routing. It listens to `popstate` and `hashchange`, then renders exactly one surface.

## Live surfaces

| Surface | Entry | Data |
| --- | --- | --- |
| Portfolio world | `src/sections/PortfolioWorld.tsx` | Static section copy and `/scroll-world` media |
| Blog listing | `src/pages/BlogPage.tsx` | `listArticles`, `listCategories` |
| Article | `src/pages/BlogDetailPage.tsx` | `getArticleBySlug`, related, adjacent |
| Privacy | `src/pages/LegalPage.tsx` | static copy in `src/pages/legal.ts` |
| Policy | `src/pages/LegalPage.tsx` | static copy in `src/pages/legal.ts` |
| Missing route | inline in `App.tsx` | none |

## Layer map

```
src/router/          path parsing and History API navigation
src/pages/           blog screens
src/components/blog/ blog UI pieces
src/blog/            API client, markdown parser, Article mapping
src/scroll-world/    vanilla scroll-scrubbed camera engine
src/sections/        PortfolioWorld (live) and older unused sections
src/lego/            Three.js brick world, not mounted by App
src/context/         theme state
src/components/      SeoHead and unused Nav/Cursor/ThemeToggle
```

## Live vs unused code

`App.tsx` currently mounts only `PortfolioWorld`, the blog pages, and the missing-page view.

These modules remain in the tree and are not imported by the live route:

- `src/lego/*` — instanced brick world
- `src/sections/Hero.tsx`, `Architecture.tsx`, `Projects.tsx`, and the other chapter sections
- `src/components/Nav.tsx`, `Cursor.tsx`, `ThemeToggle.tsx`
- `src/NetworkScene.tsx`

`src/blog/articles.ts` is fixture data for unit tests. Production blog reads go through `src/blog/api.ts`.

## Styling

- Tailwind CSS v4 is imported from `src/index.css`.
- Fonts are Titan One (display), Fredoka (body), and JetBrains Mono.
- Blog layout lives in `src/blog.css`. Setting `html[data-blog='on']` turns that stylesheet on.
- Theme tokens use `data-theme='dark' | 'light'` on `<html>`.

## Build plugins

`vite.config.ts` wires:

- `@vitejs/plugin-react`
- `@tailwindcss/vite`
- `vite.seo-plugin.ts` for default head tags, `robots.txt`, and `sitemap.xml`
- `@` alias to `src`
- `/api` proxy to the blog API
