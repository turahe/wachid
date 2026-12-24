import { describe, expect, it } from "vitest";
import { ARTICLES } from "../articles";
import { filterArticles, listingHref } from "../filterArticles";

const published = ARTICLES.filter((article) => article.status === "published");

describe("filterArticles", () => {
  it("filters by search text and category", () => {
    expect(filterArticles(published, "cache", "All").map((article) => article.slug)).toContain(
      "the-cache-is-a-contract",
    );
    expect(filterArticles(published, "", "AI").every((article) => article.category === "AI")).toBe(
      true,
    );
  });

  it("builds listing URLs from search and category", () => {
    expect(listingHref("", "All")).toBe("/blog");
    expect(listingHref("cache", "All")).toBe("/blog?q=cache");
    expect(listingHref("", "AI")).toBe("/blog?category=AI");
    expect(listingHref("cache", "AI")).toBe("/blog?q=cache&category=AI");
  });
});
