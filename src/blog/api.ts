import {
  apiGet,
  apiGetOptional,
  BlogApiError,
  type ApiCategory,
  type ApiPost,
  type ApiPublicProfile,
  type ApiSeoMeta,
  type PaginatedPosts,
} from "./client";
import { authorFromProfile, mapPostToArticle } from "./mapPost";
import type { Article, ArticleQuery } from "./types";

const PAGE_SIZE = 100;

let categoriesCache: Promise<ApiCategory[]> | null = null;
const authorCache = new Map<string, Promise<ApiPublicProfile | null>>();

async function loadCategories(): Promise<ApiCategory[]> {
  if (!categoriesCache) {
    categoriesCache = apiGet<{ items: ApiCategory[] }>("/categories").then(
      (result) => result.data.items ?? [],
    );
  }
  return categoriesCache;
}

async function loadAuthor(authorId: string): Promise<ApiPublicProfile | null> {
  const cached = authorCache.get(authorId);
  if (cached) return cached;
  const pending = apiGetOptional<ApiPublicProfile>(`/users/${encodeURIComponent(authorId)}`);
  authorCache.set(authorId, pending);
  return pending;
}

async function fetchPostPage(query: {
  page: number;
  search?: string;
  categoryId?: string;
}): Promise<PaginatedPosts> {
  const result = await apiGet<ApiPost[]>("/posts", {
    page: query.page,
    perPage: PAGE_SIZE,
    q: query.search,
    categoryId: query.categoryId,
  });
  return {
    items: result.data ?? [],
    page: result.envelope.meta?.currentPage ?? query.page,
    lastPage: result.envelope.meta?.lastPage ?? 1,
    total: result.envelope.meta?.total ?? result.data.length,
  };
}

async function fetchAllPosts(
  query: { search?: string; categoryId?: string } = {},
): Promise<ApiPost[]> {
  const first = await fetchPostPage({ page: 1, ...query });
  const posts = [...first.items];
  for (let page = 2; page <= first.lastPage; page += 1) {
    const next = await fetchPostPage({ page, ...query });
    posts.push(...next.items);
  }
  return posts;
}

async function mapPosts(posts: ApiPost[], featuredSlug?: string): Promise<Article[]> {
  const categories = await loadCategories();
  const authors = new Map<string, ApiPublicProfile | null>();
  await Promise.all(
    [...new Set(posts.map((post) => post.authorId).filter(Boolean))].map(async (authorId) => {
      authors.set(authorId, await loadAuthor(authorId));
    }),
  );

  return posts.map((post, index) =>
    mapPostToArticle(post, {
      categories,
      author: authorFromProfile(authors.get(post.authorId) ?? null),
      featured: featuredSlug ? post.slug === featuredSlug : index === 0,
    }),
  );
}

export async function listArticles(query: ArticleQuery = {}): Promise<Article[]> {
  const search = query.search?.trim() ?? "";
  const category = query.category?.trim() ?? "";
  const categories = await loadCategories();
  const categoryId =
    category && category !== "All"
      ? categories.find((item) => item.name === category)?.id
      : undefined;

  if (category && category !== "All" && !categoryId) return [];

  const posts = await fetchAllPosts({
    search: search || undefined,
    categoryId,
  });
  return mapPosts(posts);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  try {
    const result = await apiGet<ApiPost>(`/posts/${encodeURIComponent(slug)}`);
    const post = result.data;
    const [categories, profile, seo] = await Promise.all([
      loadCategories(),
      loadAuthor(post.authorId),
      apiGetOptional<ApiSeoMeta>(`/posts/${encodeURIComponent(slug)}/seo-meta`),
    ]);
    return mapPostToArticle(post, {
      categories,
      author: authorFromProfile(profile),
      seo,
    });
  } catch (error) {
    if (error instanceof BlogApiError && error.status === 404) return null;
    throw error;
  }
}

export async function listCategories(): Promise<string[]> {
  const categories = await loadCategories();
  return ["All", ...categories.map((category) => category.name)];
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

export function resetBlogApiCache(): void {
  categoriesCache = null;
  authorCache.clear();
}
