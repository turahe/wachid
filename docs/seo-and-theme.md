# SEO and theme

## Document head

`index.html` ships default title, description, Open Graph, Twitter, and icon tags.

`SeoHead` then updates those tags on the client:

- `document.title`
- description, keywords, canonical
- Open Graph and Twitter cards
- article published/modified/author tags when `ogType` is `article`
- JSON-LD for Person, and BlogPosting on article pages

`setMeta` updates every matching tag, so a plugin-injected `og:type=website` cannot remain beside `article`.

Canonical paths used by the app:

| Page | Canonical |
| --- | --- |
| World | `/#/world` |
| Blog listing | `/blog` |
| Article | `/blog/:slug` |
| Privacy | `/privacy` |
| Policy | `/policy` |
| Missing page | current pathname |

## Build-time SEO plugin

`vite.seo-plugin.ts` injects crawl tags and writes sitemap/robots output. `vite.config.ts` currently registers `/`, `/blog`, `/privacy`, and `/policy`. Article URLs are not enumerated at build time.

## Theme

`ThemeProvider` wraps the app.

1. Initial theme is `localStorage.theme` if it is `light` or `dark`, otherwise the system preference.
2. `applyThemeToDOM` sets `data-theme` and toggles the `dark` class on `<html>`.
3. After mount, theme changes are written back to `localStorage`.

`src/index.css` defines dark tokens by default and a light override under `[data-theme='light']`.

`ThemeToggle` exists, but the live world and blog nav do not currently render it. Theme still applies from storage or system preference.
