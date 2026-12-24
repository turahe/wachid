import type { Article } from "../../blog/types";
import { formatArticleDate, readingLabel } from "../../blog/format";
import { BlogLink } from "./BlogLink";

export function BlogCard({ article }: { article: Article }) {
  return (
    <article className="blog-card">
      <BlogLink href={`/blog/${article.slug}`} className="blog-card__media">
        <img src={article.cover_image} alt="" />
      </BlogLink>
      <div className="blog-card__body">
        <p className="blog-card__meta">
          <span>{article.category}</span>
          <span>{formatArticleDate(article.published_at)}</span>
          <span>{readingLabel(article.reading_time)}</span>
        </p>
        <h3>
          <BlogLink href={`/blog/${article.slug}`}>{article.title}</BlogLink>
        </h3>
        <p className="blog-card__excerpt">{article.excerpt}</p>
        <p className="blog-card__author">{article.author.name}</p>
      </div>
    </article>
  );
}
