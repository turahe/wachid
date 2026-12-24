import { BlogNav } from "@/components/blog/BlogNav";
import { SiteFooter } from "@/components/blog/SiteFooter";
import { BlogSurface } from "@/components/BlogSurface";

export default function BlogLoading() {
  return (
    <BlogSurface>
      <div className="blog-shell">
        <BlogNav current="blog" />
        <main className="blog-missing">
          <p>Loading articles…</p>
        </main>
        <SiteFooter />
      </div>
    </BlogSurface>
  );
}
