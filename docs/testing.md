# Testing

## Unit tests

Vitest runs in jsdom. Config: `vitest.config.ts`.

```bash
npm run test:unit
```

Setup file `src/test/setup.ts`:

- loads jest-dom matchers
- mocks `next/link` as a plain anchor
- mocks `next/navigation` for the listing client island
- installs the blog API fetch mock
- resets category/author caches before each test
- stubs `scrollTo` and `matchMedia`

### API mock

`src/test/blogApiMock.ts` intercepts `/api/v1/*` and serves fixture posts derived from `src/blog/articles.ts`. Other URLs fall through to the real `fetch`.

The mock supports:

- `GET /api/v1/posts` with `q`, `categoryId`, `page`, `perPage`
- `GET /api/v1/posts/:slug`
- `GET /api/v1/posts/:slug/seo-meta`
- `GET /api/v1/categories`
- `GET /api/v1/users/:authorId`

Unknown slugs return 404 envelopes, which the client maps to `null`.

### Suites

| File                                                        | Focus                                                   |
| ----------------------------------------------------------- | ------------------------------------------------------- |
| `src/__tests__/App.test.tsx`                                | world, blog, article, privacy, policy, missing surfaces |
| `src/views/__tests__/LegalPage.test.tsx`                    | privacy and policy pages                                |
| `src/views/__tests__/BlogPage.test.tsx`                     | listing, search, category, load more, empty             |
| `src/views/__tests__/BlogDetailPage.test.tsx`               | article tools and not-found                             |
| `src/blog/__tests__/api.test.ts`                            | client mapping, search, related, adjacent               |
| `src/blog/__tests__/filterArticles.test.ts`                 | listing filter and query-string URLs                    |
| `src/blog/__tests__/markdown.test.ts`                       | markdown blocks and reading time                        |
| `src/blog/__tests__/format.test.ts`                         | date and reading labels                                 |
| `src/world/__tests__/keepWorldHash.test.ts`                 | homepage hash helper                                    |
| `src/components/__tests__/SeoHead.test.tsx`                 | JSON-LD payloads                                        |
| `src/components/blog/__tests__/BlogArticleContent.test.tsx` | every article block type                                |
| `src/context/__tests__/*`                                   | theme helpers and hook                                  |

`App.test.tsx` mocks `PortfolioWorld` so homepage tests do not boot the scroll engine.

## End-to-end tests

Playwright config: `playwright.config.ts`. Chromium only. Base URL is `http://127.0.0.1:$PORT` (default 3000). The runner sets `PORT` for the Next.js server it starts and reuses an existing server outside CI.

```bash
npm run test:e2e
```

| File                | Focus                                                       |
| ------------------- | ----------------------------------------------------------- |
| `e2e/home.spec.ts`  | world hash, Blog nav link                                   |
| `e2e/blog.spec.ts`  | listing, search/filter/load more, article SEO, 404, history |
| `e2e/legal.spec.ts` | privacy and policy pages                                    |

E2E hits the live blog API. Those specs expect published posts. If the API is empty, listing assertions fail even though the empty-state UI is correct.

Current live-data assumptions in `e2e/blog.spec.ts`:

- newest featured post is `Schema is architecture`
- search `cache` finds `The cache is a contract`
- category `AI` finds `Agents need architecture, not just prompts`
- article SEO is checked on `/blog/the-queue-is-a-design-decision`

## Typecheck

```bash
npx tsc --noEmit
```

`tsconfig.json` includes `app`, `src`, and Next.js generated types.
