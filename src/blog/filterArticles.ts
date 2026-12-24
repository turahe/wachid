import type { Article } from "./types";

export function filterArticles(articles: Article[], search: string, category: string): Article[] {
  const query = search.trim().toLowerCase();
  return articles.filter((article) => {
    if (category && category !== "All" && article.category !== category) return false;
    if (!query) return true;
    const haystack = [
      article.title,
      article.excerpt,
      article.subtitle,
      article.category,
      article.author.name,
      ...article.tags,
      JSON.stringify(article.content),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });
}

export function listingHref(search: string, category: string): string {
  const params = new URLSearchParams();
  const query = search.trim();
  if (query) params.set("q", query);
  if (category && category !== "All") params.set("category", category);
  const qs = params.toString();
  return qs ? `/blog?${qs}` : "/blog";
}
