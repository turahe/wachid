import type { Article } from "../../blog/types";
import { BlogLink } from "./BlogLink";

export function BlogArticleNav({
  previous,
  next,
}: {
  previous: Article | null;
  next: Article | null;
}) {
  if (!previous && !next) return null;
  return (
    <nav className="blog-article-nav" aria-label="Previous and next articles">
      {previous ? (
        <BlogLink href={`/blog/${previous.slug}`}>
          <span>Previous</span>
          {previous.title}
        </BlogLink>
      ) : (
        <span />
      )}
      {next ? (
        <BlogLink href={`/blog/${next.slug}`}>
          <span>Next</span>
          {next.title}
        </BlogLink>
      ) : (
        <span />
      )}
    </nav>
  );
}
