# SEO and theme

## Document head

`app/layout.tsx` ships default title, description, Open Graph, Twitter, and icon tags. Fonts are loaded with `next/font/google` and exposed as CSS variables.

Each route then exports metadata:

- title and description
- canonical URL
- Open Graph and Twitter cards
- article published/modified/author tags on article pages

`JsonLd` writes Person, WebSite, BreadcrumbList, and Article structured data into the server HTML.

Canonical paths used by the app:

| Page         | Canonical     |
| ------------ | ------------- |
| World        | `/#/world`    |
| Blog listing | `/blog`       |
| Article      | `/blog/:slug` |
| Privacy      | `/privacy`    |
| Policy       | `/policy`     |

## Sitemap and robots

`app/sitemap.ts` lists `/`, `/blog`, published articles, `/privacy`, and `/policy`. `app/robots.ts` points crawlers at that sitemap.

## Theme

`ThemeProvider` wraps the app. A boot script in `app/layout.tsx` applies the stored or system theme before paint.

1. Initial theme is `localStorage.theme` if it is `light` or `dark`, otherwise the system preference.
2. `applyThemeToDOM` sets `data-theme` and toggles the `dark` class on `<html>`.
3. After mount, theme changes are written back to `localStorage`.

`src/index.css` defines dark tokens by default and a light override under `[data-theme='light']`. Theme applies from storage or system preference.
