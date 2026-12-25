import type { Metadata } from "next";
import { listArticles, listCategories } from "@/blog/server";
import JsonLd from "@/components/JsonLd";
import BlogPage from "@/views/BlogPage";
import { BLOG_DESCRIPTION, BLOG_TITLE } from "@/seo/site";

export const metadata: Metadata = {
  title: BLOG_TITLE,
  description: BLOG_DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: {
    title: BLOG_TITLE,
    description: BLOG_DESCRIPTION,
    url: "/blog",
    images: ["/scroll-world/stills/still_02_code_to_system.png"],
  },
};

export default async function BlogListingPage() {
  try {
    const [articles, categories] = await Promise.all([listArticles(), listCategories()]);
    return (
      <>
        <JsonLd description={BLOG_DESCRIPTION} canonicalPath="/blog" />
        <BlogPage articles={articles} categories={categories} />
      </>
    );
  } catch {
    return (
      <>
        <JsonLd description={BLOG_DESCRIPTION} canonicalPath="/blog" />
        <BlogPage
          articles={[]}
          categories={["All"]}
          error="Could not load articles from the blog API."
        />
      </>
    );
  }
}
