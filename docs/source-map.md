# Source map

## Root

| Path | Role |
| --- | --- |
| `index.html` | HTML shell, default SEO tags, favicons |
| `package.json` | scripts and dependencies |
| `vite.config.ts` | React, Tailwind, SEO plugin, `/api` proxy |
| `vite.seo-plugin.ts` | build-time head tags, sitemap, robots |
| `vitest.config.ts` | unit test runner |
| `playwright.config.ts` | e2e runner |
| `tsconfig.json` | TypeScript project |
| `AGENTS.md` | agent/project conventions |

## Entrypoints

| Path | Role |
| --- | --- |
| `src/main.tsx` | React mount |
| `src/App.tsx` | route switch |
| `src/index.css` | Tailwind, fonts, theme tokens |
| `src/blog.css` | blog layout |

## Router

| Path | Role |
| --- | --- |
| `src/router/routes.ts` | `parseRoute`, `keepWorldHash` |
| `src/router/navigation.ts` | `navigate`, `isModifiedClick` |

## Homepage

| Path | Role |
| --- | --- |
| `src/sections/PortfolioWorld.tsx` | live homepage |
| `src/scroll-world/mountScrollWorld.ts` | scroll-scrubbed engine |

## Blog data

| Path | Role |
| --- | --- |
| `src/blog/client.ts` | HTTP + envelope |
| `src/blog/api.ts` | blog queries |
| `src/blog/mapPost.ts` | API → Article |
| `src/blog/markdown.ts` | markdown parser |
| `src/blog/types.ts` | Article view model |
| `src/blog/format.ts` | date and reading labels |
| `src/blog/articles.ts` | unit-test fixtures |

## Blog UI

| Path | Role |
| --- | --- |
| `src/pages/BlogPage.tsx` | listing |
| `src/pages/BlogDetailPage.tsx` | article |
| `src/pages/LegalPage.tsx` | privacy and policy pages |
| `src/pages/legal.ts` | privacy and policy copy |
| `src/components/blog/*.tsx` | listing, article, nav, and footer pieces |
| `src/components/SeoHead.tsx` | client head tags |

## Theme

| Path | Role |
| --- | --- |
| `src/context/ThemeContext.tsx` | provider |
| `src/context/themeUtils.ts` | storage and DOM |
| `src/context/useTheme.ts` | hook |

## Tests

| Path | Role |
| --- | --- |
| `src/test/setup.ts` | Vitest setup |
| `src/test/blogApiMock.ts` | fetch mock |
| `src/**/__tests__/*` | unit tests |
| `e2e/*.spec.ts` | Playwright specs |

## Public assets

| Path | Role |
| --- | --- |
| `public/scroll-world/` | homepage stills and clips |
| `public/brand/logo-mark.png` | nav mark |
| `public/favicon*` / `icon-*.png` | icons |
| `public/og.svg` | default share image |

## Present but not mounted by `App`

| Path | Role |
| --- | --- |
| `src/lego/*` | Three.js brick world |
| `src/sections/Hero.tsx` and sibling chapters | older portfolio sections |
| `src/components/Nav.tsx` | older site nav |
| `src/components/Cursor.tsx` | custom cursor |
| `src/components/ThemeToggle.tsx` | theme button |
| `src/NetworkScene.tsx` | hero canvas used by `Hero` |
| `src/utils/anim.ts` | animation helpers |
