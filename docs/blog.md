# Blog

The blog is part of the same Next.js app. Listing and detail routes fetch published posts on the server and render them with the existing brick-world visual language.

## Pages

### Listing — `app/blog/page.tsx`

The route loads every published article plus categories on the server, then renders `src/views/BlogPage.tsx`. Search, category tabs, and load-more live in the client island `src/components/blog/BlogListing.tsx`. The page sets `html[data-blog='on']`.

Controls:

- Search box, optionally seeded from `?q=`
- Category tabs, including `All`, optionally seeded from `?category=`
- Featured card: newest article, hidden while searching or filtering
- Latest grid, 4 cards at a time
- Load more, which only increases the local visible count

States:

| State              | UI                                               |
| ------------------ | ------------------------------------------------ |
| Route loading      | `app/blog/loading.tsx` shows `Loading articles…` |
| API error          | alert: could not load articles                   |
| No published posts | `No published articles yet.`                     |
| Search/filter miss | `No articles match that search…`                 |

The first listing HTML already includes the server-fetched articles. The listing island then reads `?q=` and `?category=` from the URL. Later search or category changes filter that list in the browser and update the query string.

### Detail — `app/blog/[slug]/page.tsx`

The route loads the article, related articles, and previous/next neighbors on the server, then renders `src/views/BlogDetailPage.tsx` as a Server Component. Reading progress and share controls are client islands.

| Result        | UI                                           |
| ------------- | -------------------------------------------- |
| Route loading | `Loading article…`                           |
| Unknown slug  | Page not found                               |
| API failure   | Article unavailable                          |
| Success       | header, TOC, body, share, prev/next, related |

SEO title and description come from the mapped `Article`, which prefers the API `seo-meta` payload. Known slugs are generated at build time when the blog API is reachable.

## UI components

| Component               | Role                                                |
| ----------------------- | --------------------------------------------------- |
| `BlogNav`               | Brand, World, Blog, Privacy, Policy                 |
| `BlogHero`              | Listing headline                                    |
| `BlogListing`           | Search, category, featured, grid, load more         |
| `BlogSearch`            | Search field                                        |
| `BlogCategory`          | Category tabs                                       |
| `BlogFeatured`          | Lead story                                          |
| `BlogGrid` / `BlogCard` | Latest and related cards                            |
| `BlogPagination`        | Load more                                           |
| `BlogArticleHeader`     | Title, meta, author, cover                          |
| `BlogTableOfContents`   | h2/h3 jump links; hidden if fewer than two headings |
| `BlogArticleContent`    | Renders `ArticleBlock[]`                            |
| `BlogReadingProgress`   | Scroll progress bar                                 |
| `BlogShare`             | X, LinkedIn, copy link                              |
| `BlogArticleNav`        | Previous / next                                     |
| `BlogRelatedArticles`   | Up to three related cards                           |
| `BlogLink`              | Path navigation without full reload                 |

## Article model

`src/blog/types.ts` is the view model used by every blog component.

`Article.content` is a list of blocks: headings, paragraphs, lists, quotes, code, tables, images, and embeds. The API stores markdown, so `parseMarkdown` builds those blocks before render.

Inline markdown is flattened to plain text. Fenced code, tables, lists, images, and ATX headings `##`–`######` are preserved. A leading `#` title line is skipped.

## Dates and reading time

- `formatArticleDate` formats ISO dates in UTC as `Nov 18, 2026`.
- Reading time is `ceil(words / 200)`, minimum 1 minute.

## Related and adjacent posts

Both helpers load the full published list, newest first:

- **Next** is the newer neighbor (`index - 1`)
- **Previous** is the older neighbor (`index + 1`)
- Related prefers the same category, then fills from the rest of the list

## Fixtures

`src/blog/articles.ts` still holds the original sample essays. Unit tests convert those fixtures into API-shaped responses. The live pages do not import that file.
