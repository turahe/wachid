import { BlogLink } from "../components/blog/BlogLink";
import { BlogNav } from "../components/blog/BlogNav";
import { SiteFooter } from "../components/blog/SiteFooter";
import { BlogSurface } from "../components/BlogSurface";

export default function ArticleMissingPage({ error }: { error?: string | null }) {
  return (
    <BlogSurface>
      <div className="blog-shell">
        <BlogNav current="article" />
        <main className="blog-missing">
          <h1>{error ? "Article unavailable" : "Article not found"}</h1>
          <p>{error ?? "That slug does not match a published article."}</p>
          <BlogLink href="/blog" className="blog-featured__cta">
            Back to Blog
          </BlogLink>
        </main>
        <SiteFooter />
      </div>
    </BlogSurface>
  );
}
