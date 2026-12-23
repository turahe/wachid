import type { Article } from '../../blog/types';
import { BlogCard } from './BlogCard';

export function BlogGrid({ articles }: { articles: Article[] }) {
  if (articles.length === 0) {
    return (
      <p className="blog-empty" role="status">
        No articles match that search. Try another word or category.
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
