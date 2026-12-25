# Source map

## Root

| Path                         | Role                                                  |
| ---------------------------- | ----------------------------------------------------- |
| `app/`                       | App Router pages, metadata, sitemap, robots           |
| `package.json`               | scripts and dependencies                              |
| `next.config.ts`             | `@` alias, `/api` rewrite, Pages static export        |
| `.github/workflows/cloudflare-pages.yml` | Build `out/` and deploy Cloudflare Pages     |
| `wrangler.jsonc`             | Pages project name and `out/` upload directory        |
| `scripts/node27-headers.cjs` | Node 27 header preload for Next.js                    |
| `postcss.config.mjs`         | Tailwind CSS v4 PostCSS plugin                        |
| `vitest.config.ts`           | unit test runner                                      |
| `playwright.config.ts`       | e2e runner                                            |
| `tsconfig.json`              | TypeScript project                                    |
| `AGENTS.md`                  | agent/project conventions                             |

## Entrypoints

| Path             | Role                                             |
| ---------------- | ------------------------------------------------ |
| `app/layout.tsx` | root layout, `next/font`, theme boot, global CSS |
| `app/page.tsx`   | homepage                                         |
| `src/index.css`  | Tailwind, fonts, theme tokens                    |
| `src/blog.css`   | blog layout                                      |

## Router

| Path                         | Role                     |
| ---------------------------- | ------------------------ |
| `app/**/page.tsx`            | URL routes               |
| `app/**/loading.tsx`         | route loading UI         |
| `app/error.tsx`              | unexpected render errors |
| `src/world/keepWorldHash.ts` | homepage `#/world` hash  |

## Homepage

| Path                                   | Role                   |
| -------------------------------------- | ---------------------- |
| `src/components/HomeWorld.tsx`         | client homepage shell  |
| `src/sections/PortfolioWorld.tsx`      | live homepage          |
| `src/scroll-world/mountScrollWorld.ts` | scroll-scrubbed engine |

## Blog data

| Path                         | Role                               |
| ---------------------------- | ---------------------------------- |
| `src/blog/client.ts`         | HTTP + envelope                    |
| `src/blog/api.ts`            | blog queries                       |
| `src/blog/server.ts`         | request-memoized server wrappers   |
| `src/blog/filterArticles.ts` | listing search and category filter |
| `src/blog/mapPost.ts`        | API → Article                      |
| `src/blog/markdown.ts`       | markdown parser                    |
| `src/blog/types.ts`          | Article view model                 |
| `src/blog/format.ts`         | date and reading labels            |
| `src/blog/articles.ts`       | unit-test fixtures                 |

## Blog UI

| Path                                  | Role                                     |
| ------------------------------------- | ---------------------------------------- |
| `src/views/BlogPage.tsx`              | listing shell                            |
| `src/views/BlogDetailPage.tsx`        | article shell                            |
| `src/components/blog/BlogListing.tsx` | listing search, filter, and load more    |
| `src/views/LegalPage.tsx`             | privacy and policy pages                 |
| `src/views/legal.ts`                  | privacy and policy copy                  |
| `src/components/blog/*.tsx`           | listing, article, nav, and footer pieces |
| `src/components/JsonLd.tsx`           | structured data                          |

## Theme

| Path                           | Role            |
| ------------------------------ | --------------- |
| `src/context/ThemeContext.tsx` | provider        |
| `src/context/themeUtils.ts`    | storage and DOM |
| `src/context/useTheme.ts`      | hook            |

## Tests

| Path                      | Role             |
| ------------------------- | ---------------- |
| `src/test/setup.ts`       | Vitest setup     |
| `src/test/blogApiMock.ts` | fetch mock       |
| `src/**/__tests__/*`      | unit tests       |
| `e2e/*.spec.ts`           | Playwright specs |

## Public assets

| Path                             | Role                      |
| -------------------------------- | ------------------------- |
| `public/scroll-world/`           | homepage stills and clips |
| `public/brand/logo-mark.png`     | nav mark                  |
| `public/favicon*` / `icon-*.png` | icons                     |
| `public/og.svg`                  | default share image       |
