import { BlogLink } from "../components/blog/BlogLink";
import { BlogNav } from "../components/blog/BlogNav";
import { SiteFooter } from "../components/blog/SiteFooter";
import { BlogSurface } from "../components/BlogSurface";

export default function NotFoundPage() {
  return (
    <BlogSurface>
      <div className="blog-shell">
        <BlogNav />
        <main className="blog-missing">
          <h1>Page not found</h1>
          <p>The address does not match a page on this site.</p>
          <p>
            <BlogLink href="/#/world">Return to the world</BlogLink>
            {" · "}
            <BlogLink href="/blog">Open the blog</BlogLink>
          </p>
        </main>
        <SiteFooter />
      </div>
    </BlogSurface>
  );
}
