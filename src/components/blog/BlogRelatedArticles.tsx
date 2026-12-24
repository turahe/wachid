import type { Article } from "../../blog/types";
import { BlogCard } from "./BlogCard";

export function BlogRelatedArticles({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;
  return (
    <section className="blog-related" aria-labelledby="related-heading">
      <h2 id="related-heading">Related articles</h2>
      <div className="blog-grid">
        {articles.map((article) => (
          <BlogCard key={article.id} article={article} />
        ))}
      </div>
    </section>
  );
}
