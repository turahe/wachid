import type { Article } from "../../blog/types";
import { BlogCard } from "./BlogCard";

export function BlogGrid({
  articles,
  emptyLabel = "No articles match that search. Try another word or category.",
}: {
  articles: Article[];
  emptyLabel?: string;
}) {
  if (articles.length === 0) {
    return (
      <p className="blog-empty" role="status">
        {emptyLabel}
      </p>
    );
  }

  return (
    <div className="blog-grid">
      {articles.map((article) => (
        <BlogCard key={article.id} article={article} />
      ))}
    </div>
  );
}
