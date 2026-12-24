import { BlogLink } from "./BlogLink";

type BlogNavCurrent = "blog" | "article" | "privacy" | "policy";

export function BlogNav({ current }: { current?: BlogNavCurrent }) {
  return (
    <header className="blog-nav">
      <BlogLink href="/#/world" className="blog-nav__brand">
        <img src="/brand/logo-mark.png" alt="" width="28" height="28" />
        Nur Wachid
      </BlogLink>
      <nav aria-label="Blog">
        <BlogLink href="/#/world" className="blog-nav__link">
          World
        </BlogLink>
        <BlogLink
          href="/blog"
          className={`blog-nav__link ${current === "blog" ? "is-active" : ""}`}
          aria-current={current === "blog" ? "page" : undefined}
        >
          Blog
        </BlogLink>
        <BlogLink
          href="/privacy"
          className={`blog-nav__link ${current === "privacy" ? "is-active" : ""}`}
          aria-current={current === "privacy" ? "page" : undefined}
        >
          Privacy
        </BlogLink>
        <BlogLink
          href="/policy"
          className={`blog-nav__link ${current === "policy" ? "is-active" : ""}`}
          aria-current={current === "policy" ? "page" : undefined}
        >
          Policy
        </BlogLink>
      </nav>
    </header>
  );
}
