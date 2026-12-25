"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { filterArticles, listingHref } from "../../blog/filterArticles";
import type { Article } from "../../blog/types";
import { BlogCategory } from "./BlogCategory";
import { BlogFeatured } from "./BlogFeatured";
import { BlogGrid } from "./BlogGrid";
import { BlogPagination } from "./BlogPagination";
import { BlogSearch } from "./BlogSearch";

const PAGE_SIZE = 4;

export function BlogListing({
  articles,
  categories,
  initialSearch = "",
  initialCategory = "All",
  error = null,
}: {
  articles: Article[];
  categories: string[];
  initialSearch?: string;
  initialCategory?: string;
  error?: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setSearch(params.get("q") ?? "");
      setCategory(params.get("category") ?? "All");
    };

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [search, category]);

  const filtered = useMemo(
    () => filterArticles(articles, search, category),
    [articles, search, category],
  );

  const featured = useMemo(() => {
    if (search.trim() || category !== "All") return null;
    return filtered.find((article) => article.featured) ?? filtered[0] ?? null;
  }, [filtered, search, category]);

  const latest = useMemo(() => {
    const pool = featured ? filtered.filter((article) => article.slug !== featured.slug) : filtered;
    return pool.slice(0, visible);
  }, [filtered, featured, visible]);

  const latestTotal = featured ? Math.max(0, filtered.length - 1) : filtered.length;

  const syncUrl = (nextSearch: string, nextCategory: string) => {
    const href = listingHref(nextSearch, nextCategory);
    if (pathname === "/blog") {
      router.replace(href, { scroll: false });
    }
  };

  return (
    <>
      <section className="blog-toolbar" aria-label="Find articles">
        <BlogSearch
          value={search}
          onChange={(value) => {
            setSearch(value);
            syncUrl(value, category);
          }}
        />
        <BlogCategory
          categories={categories}
          active={category}
          onChange={(value) => {
            setCategory(value);
            syncUrl(search, value);
          }}
        />
      </section>
      {!error && featured ? (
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
        {error ? (
          <p className="blog-empty" role="alert">
            {error}
          </p>
        ) : (
          <BlogGrid
            articles={latest}
            emptyLabel={
              search.trim() || category !== "All"
                ? "No articles match that search. Try another word or category."
                : "No published articles yet."
            }
          />
        )}
        {!error ? (
          <BlogPagination
            visible={latest.length}
            total={latestTotal}
            onLoadMore={() => setVisible((count) => count + PAGE_SIZE)}
          />
        ) : null}
      </section>
    </>
  );
}
