import type { ArticleAuthor } from "../../blog/types";

export function BlogAuthor({ author }: { author: ArticleAuthor }) {
  return (
    <div className="blog-author">
      <span className="blog-author__mark" aria-hidden="true">
        NW
      </span>
      <div>
        <p className="blog-author__name">{author.name}</p>
        <p className="blog-author__role">{author.role}</p>
      </div>
    </div>
  );
}
