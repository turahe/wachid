import type { Article } from "../blog/types";
import { BlogHero } from "../components/blog/BlogHero";
import { BlogListing } from "../components/blog/BlogListing";
import { BlogNav } from "../components/blog/BlogNav";
import { SiteFooter } from "../components/blog/SiteFooter";
import { BlogSurface } from "../components/BlogSurface";

export default function BlogPage({
  articles,
  categories,
  search = "",
  category = "All",
  error = null,
}: {
  articles: Article[];
  categories: string[];
  search?: string;
  category?: string;
  error?: string | null;
}) {
  return (
    <BlogSurface>
      <div className="blog-shell">
        <a href="#blog-main" className="blog-skip">
          Skip to articles
        </a>
        <BlogNav current="blog" />
        <main id="blog-main">
          <BlogHero />
          <BlogListing
            articles={articles}
            categories={categories}
            initialSearch={search}
            initialCategory={category}
            error={error}
          />
        </main>
        <SiteFooter />
      </div>
    </BlogSurface>
  );
}
