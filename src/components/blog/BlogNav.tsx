import { BlogLink } from './BlogLink';

export function BlogNav({ current }: { current: 'blog' | 'article' }) {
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
          className={`blog-nav__link ${current === 'blog' ? 'is-active' : ''}`}
          aria-current={current === 'blog' ? 'page' : undefined}
        >
          Blog
        </BlogLink>
      </nav>
    </header>
  );
}
