import type { Article } from "../../blog/types";
import { formatArticleDate, readingLabel } from "../../blog/format";
import { BlogLink } from "./BlogLink";

export function BlogFeatured({ article }: { article: Article }) {
  return (
    <article className="blog-featured">
      <BlogLink href={`/blog/${article.slug}`} className="blog-featured__media">
        <img src={article.cover_image} alt="" />
      </BlogLink>
      <div className="blog-featured__copy">
        <p className="blog-card__meta">
          <span>Featured</span>
          <span>{article.category}</span>
          <span>{formatArticleDate(article.published_at)}</span>
          <span>{readingLabel(article.reading_time)}</span>
        </p>
        <h2>
          <BlogLink href={`/blog/${article.slug}`}>{article.title}</BlogLink>
        </h2>
        <p>{article.excerpt}</p>
        <p className="blog-card__author">{article.author.name}</p>
        <BlogLink href={`/blog/${article.slug}`} className="blog-featured__cta">
          Read article
        </BlogLink>
      </div>
    </article>
  );
}
