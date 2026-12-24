import { describe, expect, it } from "vitest";
import {
  getAdjacentArticles,
  getArticleBySlug,
  getRelatedArticles,
  listArticles,
  listCategories,
} from "../api";

describe("blog api", () => {
  it("lists published articles newest first", async () => {
    const articles = await listArticles();
    expect(articles.length).toBeGreaterThan(1);
    expect(articles.every((article) => article.status === "published")).toBe(true);
    const dates = articles.map((article) => article.published_at);
    expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)));
  });

  it("filters by category", async () => {
    const articles = await listArticles({ category: "AI" });
    expect(articles.length).toBeGreaterThan(0);
    expect(articles.every((article) => article.category === "AI")).toBe(true);
  });

  it("searches title, excerpt, tags, and author", async () => {
    const articles = await listArticles({ search: "cache" });
    expect(articles.map((article) => article.slug)).toContain("the-cache-is-a-contract");
    expect(
      articles.every((article) => {
        const haystack = [article.title, article.excerpt, article.subtitle, ...article.tags]
          .join(" ")
          .toLowerCase();
        return (
          haystack.includes("cache") ||
          article.content.some((block) => JSON.stringify(block).toLowerCase().includes("cache"))
        );
      }),
    ).toBe(true);
  });

  it("returns an article by slug and null for unknown slugs", async () => {
    const article = await getArticleBySlug("the-queue-is-a-design-decision");
    expect(article?.title).toBe("The queue is a design decision");
    expect(article?.content.some((block) => block.type === "h2")).toBe(true);
    expect(await getArticleBySlug("does-not-exist")).toBeNull();
  });

  it("lists All plus unique categories", async () => {
    const categories = await listCategories();
    expect(categories[0]).toBe("All");
    expect(categories).toEqual(
      expect.arrayContaining(["Systems", "Reliability", "Infrastructure", "AI"]),
    );
  });

  it("returns adjacent articles in listing order", async () => {
    const articles = await listArticles();
    const current = articles[1];
    const adjacent = await getAdjacentArticles(current.slug);
    expect(adjacent.next?.slug).toBe(articles[0].slug);
    expect(adjacent.previous?.slug).toBe(articles[2].slug);
  });

  it("prefers related articles from the same category", async () => {
    const related = await getRelatedArticles("the-queue-is-a-design-decision", 3);
    expect(related).toHaveLength(3);
    expect(related.every((article) => article.slug !== "the-queue-is-a-design-decision")).toBe(
      true,
    );
    expect(related[0].category).toBe("Systems");
  });
});
