import { useEffect, useMemo, useState } from 'react';
import { listArticles, listCategories } from '../blog/api';
import type { Article } from '../blog/types';
import { BlogCategory } from '../components/blog/BlogCategory';
import { BlogFeatured } from '../components/blog/BlogFeatured';
import { BlogGrid } from '../components/blog/BlogGrid';
import { BlogHero } from '../components/blog/BlogHero';
import { BlogNav } from '../components/blog/BlogNav';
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

  useEffect(() => {
    document.documentElement.dataset.blog = 'on';
    return () => {
      delete document.documentElement.dataset.blog;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    Promise.all([listArticles({ search, category }), listCategories()]).then(
      ([nextArticles, nextCategories]) => {
        if (cancelled) return;
        setArticles(nextArticles);
        setCategories(nextCategories);
        setReady(true);
      },
    );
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
        {featured ? (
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
          {ready ? <BlogGrid articles={latest} /> : <p className="blog-empty">Loading articles…</p>}
          <BlogPagination
            visible={latest.length}
            total={latestTotal}
            onLoadMore={() => setVisible((count) => count + PAGE_SIZE)}
          />
        </section>
      </main>
    </div>
  );
}
