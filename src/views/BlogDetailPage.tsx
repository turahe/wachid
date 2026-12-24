import type { Article } from "../blog/types";
import { BlogArticleContent } from "../components/blog/BlogArticleContent";
import { BlogArticleHeader } from "../components/blog/BlogArticleHeader";
import { BlogArticleNav } from "../components/blog/BlogArticleNav";
import { BlogNav } from "../components/blog/BlogNav";
import { SiteFooter } from "../components/blog/SiteFooter";
import { BlogReadingProgress } from "../components/blog/BlogReadingProgress";
import { BlogRelatedArticles } from "../components/blog/BlogRelatedArticles";
import { BlogShare } from "../components/blog/BlogShare";
import { BlogTableOfContents } from "../components/blog/BlogTableOfContents";
import { BlogSurface } from "../components/BlogSurface";

export default function BlogDetailPage({
  article,
  related,
  adjacent,
}: {
  article: Article;
  related: Article[];
  adjacent: { previous: Article | null; next: Article | null };
}) {
  return (
    <BlogSurface>
      <div className="blog-shell blog-shell--article">
        <BlogReadingProgress />
        <a href="#article-body" className="blog-skip">
          Skip to article
        </a>
        <BlogNav current="article" />
        <main>
          <BlogArticleHeader article={article} />
          <div className="blog-article-layout">
            <BlogTableOfContents content={article.content} />
            <article id="article-body">
              <BlogArticleContent content={article.content} />
              <BlogShare title={article.title} />
              <BlogArticleNav previous={adjacent.previous} next={adjacent.next} />
            </article>
          </div>
          <BlogRelatedArticles articles={related} />
        </main>
        <SiteFooter />
      </div>
    </BlogSurface>
  );
}
