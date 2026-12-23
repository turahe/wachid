import { ARTICLES } from './articles';
import type { Article, ArticleQuery } from './types';

/**
 * Blog content access.
 * Today this reads local published articles. Swap the body of these
 * functions for a CMS/API client later without changing page components.
 */
export async function listArticles(query: ArticleQuery = {}): Promise<Article[]> {
  const search = query.search?.trim().toLowerCase() ?? '';
  const category = query.category?.trim() ?? '';

  return ARTICLES.filter((article) => article.status === 'published')
    .filter((article) => (category && category !== 'All' ? article.category === category : true))
    .filter((article) => {
      if (!search) return true;
      const haystack = [
        article.title,
        article.excerpt,
        article.subtitle,
        article.category,
        article.author.name,
        ...article.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(search);
    })
    .sort((a, b) => b.published_at.localeCompare(a.published_at));
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const article = ARTICLES.find((item) => item.slug === slug && item.status === 'published');
  return article ?? null;
}

export async function listCategories(): Promise<string[]> {
  const set = new Set(
    ARTICLES.filter((article) => article.status === 'published').map((article) => article.category),
  );
  return ['All', ...Array.from(set)];
}

export async function getAdjacentArticles(slug: string): Promise<{
  previous: Article | null;
  next: Article | null;
}> {
  const articles = await listArticles();
  const index = articles.findIndex((article) => article.slug === slug);
  if (index < 0) return { previous: null, next: null };
  return {
    previous: articles[index + 1] ?? null,
    next: articles[index - 1] ?? null,
  };
}

export async function getRelatedArticles(slug: string, limit = 3): Promise<Article[]> {
  const current = await getArticleBySlug(slug);
  if (!current) return [];
  const articles = await listArticles();
  return articles
    .filter((article) => article.slug !== slug)
    .sort((a, b) => {
      const aScore = a.category === current.category ? 1 : 0;
      const bScore = b.category === current.category ? 1 : 0;
      return bScore - aScore;
    })
    .slice(0, limit);
}

export function publishedArticles(): Article[] {
  return ARTICLES.filter((article) => article.status === 'published');
}
