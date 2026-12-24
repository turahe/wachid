import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAdjacentArticles,
  getArticleBySlug,
  getRelatedArticles,
  listArticles,
} from "@/blog/server";
import JsonLd from "@/components/JsonLd";
import BlogDetailPage from "@/views/BlogDetailPage";
import ArticleMissingPage from "@/views/ArticleMissingPage";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const articles = await listArticles();
    return articles.map((article) => ({ slug: article.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const article = await getArticleBySlug(slug);
    if (!article) {
      return {
        title: "Article not found · Nur Wachid",
        description: "That article is missing or unpublished.",
        alternates: { canonical: `/blog/${slug}` },
      };
    }
    return {
      title: article.seo_title,
      description: article.seo_description,
      alternates: { canonical: `/blog/${article.slug}` },
      openGraph: {
        title: article.seo_title,
        description: article.seo_description,
        url: `/blog/${article.slug}`,
        type: "article",
        publishedTime: article.published_at,
        modifiedTime: article.updated_at,
        authors: [article.author.name],
        images: [article.cover_image],
      },
      twitter: {
        card: "summary_large_image",
        title: article.seo_title,
        description: article.seo_description,
        images: [article.cover_image],
      },
    };
  } catch {
    return {
      title: "Article unavailable · Nur Wachid",
      description: "Could not load this article from the blog API.",
      alternates: { canonical: `/blog/${slug}` },
    };
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let article;
  let related;
  let adjacent;
  try {
    [article, related, adjacent] = await Promise.all([
      getArticleBySlug(slug),
      getRelatedArticles(slug),
      getAdjacentArticles(slug),
    ]);
  } catch {
    return <ArticleMissingPage error="Could not load this article from the blog API." />;
  }

  if (!article) notFound();

  return (
    <>
      <JsonLd
        description={article.seo_description}
        canonicalPath={`/blog/${article.slug}`}
        article={{
          headline: article.title,
          datePublished: article.published_at,
          dateModified: article.updated_at,
          authorName: article.author.name,
          image: article.cover_image,
          section: article.category,
          tags: article.tags,
        }}
      />
      <BlogDetailPage article={article} related={related} adjacent={adjacent} />
    </>
  );
}
