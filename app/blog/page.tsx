import type { Metadata } from "next";
import { listArticles, listCategories } from "@/blog/server";
import JsonLd from "@/components/JsonLd";
import BlogPage from "@/views/BlogPage";
import { BLOG_DESCRIPTION, BLOG_TITLE } from "@/seo/site";

export const revalidate = 60;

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

function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export default async function BlogListingPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; category?: string | string[] }>;
}) {
  const params = await searchParams;
  const search = firstParam(params.q);
  const category = firstParam(params.category) || "All";

  try {
    const [articles, categories] = await Promise.all([listArticles(), listCategories()]);
    return (
      <>
        <JsonLd description={BLOG_DESCRIPTION} canonicalPath="/blog" />
        <BlogPage
          articles={articles}
          categories={categories}
          search={search}
          category={categories.includes(category) ? category : "All"}
        />
      </>
    );
  } catch {
    return (
      <>
        <JsonLd description={BLOG_DESCRIPTION} canonicalPath="/blog" />
        <BlogPage
          articles={[]}
          categories={["All"]}
          search={search}
          category="All"
          error="Could not load articles from the blog API."
        />
      </>
    );
  }
}
