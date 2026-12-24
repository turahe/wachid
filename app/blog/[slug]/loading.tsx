import { BlogNav } from "@/components/blog/BlogNav";
import { SiteFooter } from "@/components/blog/SiteFooter";
import { BlogSurface } from "@/components/BlogSurface";

export default function ArticleLoading() {
  return (
    <BlogSurface>
      <div className="blog-shell">
        <BlogNav current="article" />
        <main className="blog-missing">
          <p>Loading article…</p>
        </main>
        <SiteFooter />
      </div>
    </BlogSurface>
  );
}
