"use client";

import { useEffect } from "react";
import { BlogNav } from "@/components/blog/BlogNav";
import { SiteFooter } from "@/components/blog/SiteFooter";
import { BlogSurface } from "@/components/BlogSurface";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <BlogSurface>
      <div className="blog-shell">
        <BlogNav />
        <main className="blog-missing">
          <h1>Something went wrong</h1>
          <p>The page could not be rendered. Try again, or return to the world.</p>
          <p>
            <button type="button" onClick={() => retry()}>
              Try again
            </button>
            {" · "}
            <a href="/#/world">Return to the world</a>
          </p>
        </main>
        <SiteFooter />
      </div>
    </BlogSurface>
  );
}
