import { useEffect, useMemo } from 'react';

export interface SeoArticle {
  headline: string;
  datePublished: string;
  dateModified: string;
  authorName: string;
  image: string;
  section: string;
  tags: string[];
}

export interface SeoPageProps {
  /** Title override — gets appended to the brand suffix pattern. */
  title?: string;
  /** Short (≤160 char) description override. */
  description?: string;
  /** Canonical URL path relative to base. Defaults to "/". */
  canonicalPath?: string;
  /** OG image override. */
  ogImage?: string;
  ogType?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  article?: SeoArticle;
}

const SITE_NAME = 'Nur Wachid — Senior Software Engineer';
const DEFAULT_TITLE =
  'Nur Wachid — Senior Software Engineer | Systems, Infrastructure & AI';
const DEFAULT_DESCRIPTION =
  'Senior software engineer designing and shipping production distributed systems, infrastructure, and AI engineering. Portfolio of architecture, reliability, and systems depth work.';
const KEYWORDS = [
  'senior software engineer',
  'systems engineer',
  'distributed systems',
  'backend engineering',
  'infrastructure',
  'ai engineering',
  'site reliability',
  'cloud architecture',
  'portfolio',
];

function setMeta(name: string, attr: 'name' | 'property', content: string) {
  if (typeof document === 'undefined') return;
  const nodes = document.head.querySelectorAll<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (nodes.length === 0) {
    const el = document.createElement('meta');
    el.setAttribute(attr, name);
    el.setAttribute('content', content);
    document.head.appendChild(el);
    return;
  }
  nodes.forEach((el) => el.setAttribute('content', content));
}

function setLink(rel: string, href: string) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function absoluteUrl(path: string): string {
  if (typeof window === 'undefined') return path;
  if (/^https?:\/\//.test(path)) return path;
  return new URL(path, window.location.origin).toString();
}

/**
 * Head-side SEO metadata.
 *
 * Keeps <title>, meta description, canonical URL, and structured data in sync.
 */
export default function SeoHead({
  title,
  description,
  canonicalPath = '/',
  ogImage,
  ogType = 'website',
  publishedTime,
  modifiedTime,
  author,
  article,
}: SeoPageProps) {
  const finalTitle = title ?? DEFAULT_TITLE;
  const finalDescription = description ?? DEFAULT_DESCRIPTION;
  const finalCanonical = canonicalPath;
  const finalOgImage = ogImage ?? '/og.svg';

  useEffect(() => {
    const canonical = absoluteUrl(finalCanonical);
    const image = absoluteUrl(finalOgImage);
    document.title = finalTitle;
    setMeta('description', 'name', finalDescription);
    setMeta('keywords', 'name', KEYWORDS.join(', '));
    setLink('canonical', canonical);

    setMeta('og:site_name', 'property', SITE_NAME);
    setMeta('og:type', 'property', ogType);
    setMeta('og:locale', 'property', 'en_US');
    setMeta('og:title', 'property', finalTitle);
    setMeta('og:description', 'property', finalDescription);
    setMeta('og:url', 'property', canonical);
    setMeta('og:image', 'property', image);
    setMeta('og:image:alt', 'property', `${SITE_NAME} — ${finalDescription}`);
    setMeta('og:image:width', 'property', '1200');
    setMeta('og:image:height', 'property', '630');

    if (ogType === 'article') {
      if (publishedTime) setMeta('article:published_time', 'property', publishedTime);
      if (modifiedTime) setMeta('article:modified_time', 'property', modifiedTime);
      if (author) setMeta('article:author', 'property', author);
    }

    setMeta('twitter:card', 'name', 'summary_large_image');
    setMeta('twitter:title', 'name', finalTitle);
    setMeta('twitter:description', 'name', finalDescription);
    setMeta('twitter:image', 'name', image);
    setMeta('twitter:image:alt', 'name', `${SITE_NAME} — ${finalDescription}`);
  }, [
    finalTitle,
    finalDescription,
    finalCanonical,
    finalOgImage,
    ogType,
    publishedTime,
    modifiedTime,
    author,
  ]);

  const personSchema = useMemo(() => {
    return {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Nur Wachid',
      url: '/',
      image: '/icon-512.png',
      jobTitle: 'Senior Software Engineer',
      description: finalDescription,
      knowsAbout: [
        'Distributed Systems',
        'Backend Engineering',
        'Cloud Infrastructure',
        'Site Reliability',
        'AI Engineering',
        'Systems Architecture',
      ],
      sameAs: [
        'https://github.com/turahe',
        'https://www.linkedin.com/in/nur.wachid',
        'https://twitter.com/wach_1',
      ],
      worksIn: {
        '@type': 'Place',
        name: 'Remote',
      },
      potentialAction: {
        '@type': 'ContactAction',
        target: '/#contact',
      },
    };
  }, [finalDescription]);

  const webSiteSchema = useMemo(() => {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: '/',
      inLanguage: 'en-US',
      description: finalDescription,
      potentialAction: {
        '@type': 'SearchAction',
        target: '/blog?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    };
  }, [finalDescription]);

  const breadcrumbSchema = useMemo(() => {
    const items = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: '/',
      },
    ];
    if (canonicalPath.startsWith('/blog')) {
      items.push({
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: '/blog',
      });
    }
    if (article) {
      items.push({
        '@type': 'ListItem',
        position: 3,
        name: article.headline,
        item: canonicalPath,
      });
    }
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items,
    };
  }, [article, canonicalPath]);

  const articleSchema = useMemo(() => {
    if (!article) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.headline,
      description: finalDescription,
      image: article.image,
      datePublished: article.datePublished,
      dateModified: article.dateModified,
      author: {
        '@type': 'Person',
        name: article.authorName,
      },
      publisher: {
        '@type': 'Person',
        name: 'Nur Wachid',
      },
      articleSection: article.section,
      keywords: article.tags.join(', '),
      mainEntityOfPage: canonicalPath,
    };
  }, [article, canonicalPath, finalDescription]);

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
