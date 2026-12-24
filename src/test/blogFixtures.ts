import {
  getAdjacentArticles,
  getArticleBySlug,
  getRelatedArticles,
  listArticles,
  listCategories,
} from "../blog/api";

export async function loadListingFixtures() {
  const [articles, categories] = await Promise.all([listArticles(), listCategories()]);
  return { articles, categories };
}

export async function loadArticleFixtures(slug: string) {
  const [article, related, adjacent] = await Promise.all([
    getArticleBySlug(slug),
    getRelatedArticles(slug),
    getAdjacentArticles(slug),
  ]);
  return { article, related, adjacent };
}
