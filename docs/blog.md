# Blog

The blog is part of the same React app. Listing and detail pages fetch published posts from the blog API and render them with the existing brick-world visual language.

## Pages

### Listing — `src/pages/BlogPage.tsx`

On mount the page sets `html[data-blog='on']` and loads articles plus categories.

Controls:

- Search box, optionally seeded from `?q=`
- Category tabs, including `All`
- Featured card: newest article, hidden while searching or filtering
- Latest grid, 4 cards at a time
- Load more, which only increases the local visible count

States:

| State | UI |
| --- | --- |
| Loading | `Loading articles…` |
| API error | alert: could not load articles |
| No published posts | `No published articles yet.` |
| Search/filter miss | `No articles match that search…` |

Featured and latest stay hidden until the current request finishes, so a previous result set does not flash under a new query.

### Detail — `src/pages/BlogDetailPage.tsx`

The page loads the article, related articles, and previous/next neighbors in parallel.

| Result | UI |
| --- | --- |
| In flight | `Loading article…` |
| Unknown slug | Article not found |
| API failure | Article unavailable |
| Success | header, TOC, body, share, prev/next, related |

SEO title and description come from the mapped `Article`, which prefers the API `seo-meta` payload.

## UI components

| Component | Role |
| --- | --- |
| `BlogNav` | Brand, World, Blog |
| `BlogHero` | Listing headline |
| `BlogSearch` | Search field |
| `BlogCategory` | Category tabs |
| `BlogFeatured` | Lead story |
| `BlogGrid` / `BlogCard` | Latest and related cards |
| `BlogPagination` | Load more |
| `BlogArticleHeader` | Title, meta, author, cover |
| `BlogTableOfContents` | h2/h3 jump links; hidden if fewer than two headings |
| `BlogArticleContent` | Renders `ArticleBlock[]` |
| `BlogReadingProgress` | Scroll progress bar |
| `BlogShare` | X, LinkedIn, copy link |
| `BlogArticleNav` | Previous / next |
| `BlogRelatedArticles` | Up to three related cards |
| `BlogLink` | Path navigation without full reload |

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
