import { cache } from "react";
import {
  getAdjacentArticles as loadAdjacentArticles,
  getArticleBySlug as loadArticleBySlug,
  getRelatedArticles as loadRelatedArticles,
  listArticles as loadArticles,
  listCategories as loadCategories,
} from "./api";
import type { ArticleQuery } from "./types";

export const listArticles = cache((query: ArticleQuery = {}) => loadArticles(query));
export const listCategories = cache(() => loadCategories());
export const getArticleBySlug = cache((slug: string) => loadArticleBySlug(slug));
export const getRelatedArticles = cache((slug: string, limit = 3) =>
  loadRelatedArticles(slug, limit),
);
export const getAdjacentArticles = cache((slug: string) => loadAdjacentArticles(slug));
