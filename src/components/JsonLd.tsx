import { DEFAULT_DESCRIPTION, SITE_NAME } from "../seo/site";

export interface SeoArticle {
  headline: string;
  datePublished: string;
  dateModified: string;
  authorName: string;
  image: string;
  section: string;
  tags: string[];
}

export default function JsonLd({
  description = DEFAULT_DESCRIPTION,
  canonicalPath = "/",
  article,
}: {
  description?: string;
  canonicalPath?: string;
  article?: SeoArticle;
}) {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Nur Wachid",
    url: "/",
    image: "/icon-512.png",
    jobTitle: "Senior Software Engineer",
    description,
    knowsAbout: [
      "Distributed Systems",
      "Backend Engineering",
      "Cloud Infrastructure",
      "Site Reliability",
      "AI Engineering",
      "Systems Architecture",
    ],
    sameAs: [
      "https://github.com/turahe",
      "https://www.linkedin.com/in/nur.wachid",
      "https://twitter.com/wach_1",
    ],
    worksIn: {
      "@type": "Place",
      name: "Remote",
    },
    potentialAction: {
      "@type": "ContactAction",
      target: "/#contact",
    },
  };

  const webSiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: "/",
    inLanguage: "en-US",
    description,
    potentialAction: {
      "@type": "SearchAction",
      target: "/blog?q={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  const items = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "/",
    },
  ];
  if (canonicalPath.startsWith("/blog")) {
    items.push({
      "@type": "ListItem",
      position: 2,
      name: "Blog",
      item: "/blog",
    });
  }
  if (article) {
    items.push({
      "@type": "ListItem",
      position: 3,
      name: article.headline,
      item: canonicalPath,
    });
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  };

  const articleSchema = article
    ? {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: article.headline,
        description,
        image: article.image,
        datePublished: article.datePublished,
        dateModified: article.dateModified,
        author: {
          "@type": "Person",
          name: article.authorName,
        },
        publisher: {
          "@type": "Person",
          name: "Nur Wachid",
        },
        articleSection: article.section,
        keywords: article.tags.join(", "),
        mainEntityOfPage: canonicalPath,
      }
    : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {articleSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
        />
      ) : null}
    </>
  );
}
