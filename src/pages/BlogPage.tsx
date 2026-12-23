import { useEffect, useMemo, useState } from 'react';
import { listArticles, listCategories } from '../blog/api';
import type { Article } from '../blog/types';
import { BlogCategory } from '../components/blog/BlogCategory';
import { BlogFeatured } from '../components/blog/BlogFeatured';
import { BlogGrid } from '../components/blog/BlogGrid';
import { BlogHero } from '../components/blog/BlogHero';
import { BlogNav } from '../components/blog/BlogNav';
import { SiteFooter } from '../components/blog/SiteFooter';
import { BlogPagination } from '../components/blog/BlogPagination';
import { BlogSearch } from '../components/blog/BlogSearch';
import SeoHead from '../components/SeoHead';

const PAGE_SIZE = 4;

export default function BlogPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [search, setSearch] = useState(() =>
    typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('q') ?? '',
  );
  const [category, setCategory] = useState('All');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.dataset.blog = 'on';
    return () => {
      delete document.documentElement.dataset.blog;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    setError(null);
    Promise.all([listArticles({ search, category }), listCategories()])
      .then(([nextArticles, nextCategories]) => {
        if (cancelled) return;
        setArticles(nextArticles);
        setCategories(nextCategories);
        setReady(true);
      })
      .catch(() => {
        if (cancelled) return;
        setArticles([]);
        setError('Could not load articles from the blog API.');
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [search, category]);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [search, category]);

  const featured = useMemo(() => {
    if (search.trim() || category !== 'All') return null;
    return articles.find((article) => article.featured) ?? articles[0] ?? null;
  }, [articles, search, category]);

  const latest = useMemo(() => {
    const pool = featured ? articles.filter((article) => article.slug !== featured.slug) : articles;
    return pool.slice(0, visible);
  }, [articles, featured, visible]);

  const latestTotal = featured ? Math.max(0, articles.length - 1) : articles.length;

  return (
    <div className="blog-shell">
      <SeoHead
        title="Notes from the stack · Nur Wachid"
        description="Essays on queues, failure, caches, and the systems that have to keep working after the diagram is forgotten."
        canonicalPath="/blog"
        ogImage="/scroll-world/stills/still_02_code_to_system.png"
      />
      <a href="#blog-main" className="blog-skip">
        Skip to articles
      </a>
      <BlogNav current="blog" />
      <main id="blog-main">
        <BlogHero />
        <section className="blog-toolbar" aria-label="Find articles">
          <BlogSearch value={search} onChange={setSearch} />
          <BlogCategory categories={categories} active={category} onChange={setCategory} />
        </section>
        {ready && !error && featured ? (
          <section className="blog-section" aria-labelledby="featured-heading">
            <h2 id="featured-heading" className="blog-section__title">
              Featured
            </h2>
            <BlogFeatured article={featured} />
          </section>
        ) : null}
        <section className="blog-section" aria-labelledby="latest-heading">
          <h2 id="latest-heading" className="blog-section__title">
            Latest articles
          </h2>
          {!ready ? <p className="blog-empty">Loading articles…</p> : null}
          {ready && error ? (
            <p className="blog-empty" role="alert">
              {error}
            </p>
          ) : null}
          {ready && !error ? (
            <BlogGrid
              articles={latest}
              emptyLabel={
                search.trim() || category !== 'All'
                  ? 'No articles match that search. Try another word or category.'
                  : 'No published articles yet.'
              }
            />
          ) : null}
          {ready && !error ? (
            <BlogPagination
              visible={latest.length}
              total={latestTotal}
              onLoadMore={() => setVisible((count) => count + PAGE_SIZE)}
            />
          ) : null}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
