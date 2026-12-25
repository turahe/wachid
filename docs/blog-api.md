# Blog API client

The homepage talks to the public Go blog API. Client code lives in `src/blog/`.

## Modules

| File                | Responsibility                                    |
| ------------------- | ------------------------------------------------- |
| `client.ts`         | `fetch`, envelope parsing, `BlogApiError`         |
| `api.ts`            | listing, detail, categories, related, adjacent    |
| `server.ts`         | React `cache()` wrappers used by App Router pages |
| `filterArticles.ts` | browser listing search and category filter        |
| `mapPost.ts`        | API post → `Article`                              |
| `markdown.ts`       | markdown → `ArticleBlock[]`, reading time         |
| `format.ts`         | date and reading-time labels                      |
| `types.ts`          | view model                                        |

## Base URL

Default: `/api/v1`.

Override the browser base with `NEXT_PUBLIC_BLOG_API_URL` when the API is on another origin. Server renders use `BLOG_API_URL` or `BLOG_API_ORIGIN`. Local Next.js already rewrites `/api`. The Workers static deploy has no rewrite, so that build must set `NEXT_PUBLIC_BLOG_API_URL` to the public API.

## Envelope

Successful JSON looks like:

```json
{
  "ok": true,
  "code": 2000401,
  "data": {},
  "meta": { "requestId": "…" }
}
```

Paginated lists put the page array in `data` and paging fields in `meta` (`currentPage`, `lastPage`, `perPage`, `total`).

Errors use `{ ok: false, error: { code, message } }`. The client throws `BlogApiError` with the HTTP status. Network failure uses status `0`.

`apiGetOptional` turns 404 into `null`. Other failures still throw.

## Endpoints used

| Call                                          | Purpose                                     |
| --------------------------------------------- | ------------------------------------------- |
| `GET /posts?page&perPage&q&categoryId`        | Published list or full-text search          |
| `GET /posts/:slug`                            | One published post                          |
| `GET /posts/:slug/seo-meta`                   | Rendered SEO title and description          |
| `GET /categories`                             | `{ items: [...] }` in nest order            |
| `GET /users/:id`                              | Public author profile                       |
| `GET /media/:id/transform?w=1200&format=webp` | Cover image when `coverImageMediaId` is set |

List requests use `perPage=100` and follow `lastPage` until every matching post is loaded. The listing page then paginates in the browser.

The listing route loads every published post on the server. Category tabs and search then filter that list in the browser. `listArticles({ search, category })` still maps a category name to `categoryId` when a caller asks the API directly.

## Mapping rules

`mapPostToArticle`:

- Category name comes from the categories list; missing category becomes `Notes`
- Subtitle reuses the excerpt
- Cover uses the media transform URL, or a scroll-world still chosen by slug hash
- Author name prefers `displayName`, then `fullName`, then `username`
- Author role uses the first line of bio, otherwise `Senior Software Engineer`
- SEO title/description prefer `seo-meta`, otherwise title and excerpt
- The first listed post is marked `featured`

If the public profile is private or missing, the author falls back to Nur Wachid.

## Caches

`api.ts` keeps in-memory promises for:

- the category list
- each author profile

`resetBlogApiCache()` clears both. Unit tests call it before every test.

## Known API limits

- Public list and detail payloads currently omit tags. JSON-LD tags are empty unless a future API response includes them.
- The API has no featured flag. The newest published post is treated as featured.
- Cover images need a ready media asset. Posts without `coverImageMediaId` use local stills.
- Listing search scans the articles already rendered for that page. Direct `listArticles({ search })` calls still use the API `q` parameter.
