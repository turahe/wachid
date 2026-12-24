import {
  blogPublicApiBase,
  type ApiCategory,
  type ApiPost,
  type ApiPublicProfile,
  type ApiSeoMeta,
} from "./client";
import { parseMarkdown, readingTimeMinutes } from "./markdown";
import type { Article, ArticleAuthor } from "./types";

const FALLBACK_COVERS = [
  "/scroll-world/stills/still_02_code_to_system.png",
  "/scroll-world/stills/still_03_architecture.png",
  "/scroll-world/stills/still_04_invisible_infra.png",
  "/scroll-world/stills/still_05_ai_engineer.png",
  "/scroll-world/stills/still_01_terminal.png",
  "/scroll-world/stills/still_06_projects.png",
];

const DEFAULT_AUTHOR: ArticleAuthor = {
  name: "Nur Wachid",
  role: "Senior Software Engineer",
};

function hashSlug(slug: string): number {
  let hash = 0;
  for (const char of slug) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}

export function coverImageFor(post: ApiPost): string {
  if (post.coverImageMediaId) {
    return `${blogPublicApiBase()}/media/${post.coverImageMediaId}/transform?w=1200&format=webp`;
  }
  return FALLBACK_COVERS[hashSlug(post.slug) % FALLBACK_COVERS.length] ?? FALLBACK_COVERS[0];
}

export function authorFromProfile(profile: ApiPublicProfile | null): ArticleAuthor {
  if (!profile) return DEFAULT_AUTHOR;
  const name =
    profile.displayName?.trim() ||
    profile.fullName?.trim() ||
    profile.username.trim() ||
    DEFAULT_AUTHOR.name;
  const role = profile.bio?.trim().split("\n")[0]?.slice(0, 80) || DEFAULT_AUTHOR.role;
  return { name, role };
}

function tagNames(post: ApiPost): string[] {
  if (!post.tags) return [];
  return post.tags
    .map((tag) => (typeof tag === "string" ? tag : tag.name?.trim() || tag.slug?.trim() || ""))
    .filter(Boolean);
}

export function mapPostToArticle(
  post: ApiPost,
  options: {
    categories?: ApiCategory[];
    author?: ArticleAuthor;
    seo?: ApiSeoMeta | null;
    featured?: boolean;
  } = {},
): Article {
  const category = options.categories?.find((item) => item.id === post.categoryId)?.name ?? "Notes";
  const published = post.publishedAt || post.createdAt;
  const excerpt = post.excerpt?.trim() || post.title;
  const seoTitle = options.seo?.title?.trim() || `${post.title} · Nur Wachid`;
  const seoDescription = options.seo?.metaDescription?.trim() || excerpt;

  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt,
    subtitle: excerpt,
    content: parseMarkdown(post.content || ""),
    cover_image: coverImageFor(post),
    author: options.author ?? DEFAULT_AUTHOR,
    category,
    tags: tagNames(post),
    published_at: published,
    updated_at: post.updatedAt || published,
    reading_time: readingTimeMinutes(post.content || excerpt),
    seo_title: seoTitle,
    seo_description: seoDescription,
    status: post.status === "published" ? "published" : "draft",
    featured: options.featured,
  };
}
