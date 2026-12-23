import { useEffect, useState } from 'react';
import { getAdjacentArticles, getArticleBySlug, getRelatedArticles } from '../blog/api';
import type { Article } from '../blog/types';
import { BlogArticleContent } from '../components/blog/BlogArticleContent';
import { BlogArticleHeader } from '../components/blog/BlogArticleHeader';
import { BlogArticleNav } from '../components/blog/BlogArticleNav';
import { BlogLink } from '../components/blog/BlogLink';
import { BlogNav } from '../components/blog/BlogNav';
import { SiteFooter } from '../components/blog/SiteFooter';
import { BlogReadingProgress } from '../components/blog/BlogReadingProgress';
import { BlogRelatedArticles } from '../components/blog/BlogRelatedArticles';
import { BlogShare } from '../components/blog/BlogShare';
import { BlogTableOfContents } from '../components/blog/BlogTableOfContents';
import SeoHead from '../components/SeoHead';

export default function BlogDetailPage({ slug }: { slug: string }) {
  const [article, setArticle] = useState<Article | null | undefined>(undefined);
  const [related, setRelated] = useState<Article[]>([]);
  const [adjacent, setAdjacent] = useState<{ previous: Article | null; next: Article | null }>({
    previous: null,
    next: null,
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.dataset.blog = 'on';
    return () => {
      delete document.documentElement.dataset.blog;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setArticle(undefined);
    setError(null);
    Promise.all([getArticleBySlug(slug), getRelatedArticles(slug), getAdjacentArticles(slug)])
      .then(([nextArticle, nextRelated, nextAdjacent]) => {
        if (cancelled) return;
        setArticle(nextArticle);
        setRelated(nextRelated);
        setAdjacent(nextAdjacent);
      })
      .catch(() => {
        if (cancelled) return;
        setArticle(null);
        setError('Could not load this article from the blog API.');
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (article === undefined) {
    return (
      <div className="blog-shell">
        <BlogNav current="article" />
        <main className="blog-missing">
          <p>Loading article…</p>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="blog-shell">
        <SeoHead
          title={error ? 'Article unavailable · Nur Wachid' : 'Article not found · Nur Wachid'}
          description={error ?? 'That article is missing or unpublished.'}
          canonicalPath={`/blog/${slug}`}
        />
        <BlogNav current="article" />
        <main className="blog-missing">
          <h1>{error ? 'Article unavailable' : 'Article not found'}</h1>
          <p>{error ?? 'That slug does not match a published article.'}</p>
          <BlogLink href="/blog" className="blog-featured__cta">
            Back to Blog
          </BlogLink>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="blog-shell blog-shell--article">
      <SeoHead
        title={article.seo_title}
        description={article.seo_description}
        canonicalPath={`/blog/${article.slug}`}
        ogImage={article.cover_image}
        ogType="article"
        publishedTime={article.published_at}
        modifiedTime={article.updated_at}
        author={article.author.name}
        article={{
          headline: article.title,
          datePublished: article.published_at,
          dateModified: article.updated_at,
          authorName: article.author.name,
          image: article.cover_image,
          section: article.category,
          tags: article.tags,
        }}
      />
      <BlogReadingProgress />
      <a href="#article-body" className="blog-skip">
        Skip to article
      </a>
      <BlogNav current="article" />
      <main>
        <BlogArticleHeader article={article} />
        <div className="blog-article-layout">
          <BlogTableOfContents content={article.content} />
          <article id="article-body">
            <BlogArticleContent content={article.content} />
            <BlogShare title={article.title} />
            <BlogArticleNav previous={adjacent.previous} next={adjacent.next} />
          </article>
        </div>
        <BlogRelatedArticles articles={related} />
      </main>
      <SiteFooter />
    </div>
  );
}
