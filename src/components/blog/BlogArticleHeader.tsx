import type { Article } from '../../blog/types';
import { formatArticleDate, readingLabel } from '../../blog/format';
import { BlogAuthor } from './BlogAuthor';
import { BlogLink } from './BlogLink';

export function BlogArticleHeader({ article }: { article: Article }) {
  return (
    <header className="blog-article-header">
      <BlogLink href="/blog" className="blog-back">
        Back to Blog
      </BlogLink>
      <p className="blog-card__meta">
        <span>{article.category}</span>
        <span>{formatArticleDate(article.published_at)}</span>
        <span>{readingLabel(article.reading_time)}</span>
      </p>
      <h1>{article.title}</h1>
      <p className="blog-article-header__subtitle">{article.subtitle}</p>
      <BlogAuthor author={article.author} />
      <figure className="blog-article-header__cover">
        <img src={article.cover_image} alt="" />
      </figure>
    </header>
  );
}
