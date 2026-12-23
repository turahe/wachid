import { useEffect } from 'react';
import { BlogLink } from '../components/blog/BlogLink';
import { BlogNav } from '../components/blog/BlogNav';
import { SiteFooter } from '../components/blog/SiteFooter';
import SeoHead from '../components/SeoHead';
import { legalDocument, type LegalKind } from './legal';

export default function LegalPage({ kind }: { kind: LegalKind }) {
  const legal = legalDocument(kind);

  useEffect(() => {
    document.documentElement.dataset.blog = 'on';
    return () => {
      delete document.documentElement.dataset.blog;
    };
  }, []);

  return (
    <div className="blog-shell">
      <SeoHead
        title={legal.seoTitle}
        description={legal.description}
        canonicalPath={legal.path}
      />
      <a href="#legal-main" className="blog-skip">
        Skip to content
      </a>
      <BlogNav current={kind} />
      <main id="legal-main" className="legal-page">
        <header className="legal-page__header">
          <h1>{legal.title}</h1>
          <p className="legal-page__updated">Updated {legal.updated}</p>
          <p>{legal.intro}</p>
        </header>
        <div className="legal-page__layout">
          <nav className="legal-toc" aria-label="On this page">
            <p>On this page</p>
            <ol>
              {legal.sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ol>
          </nav>
          <article className="blog-prose">
            {legal.sections.map((section) => (
              <section key={section.id} aria-labelledby={section.id}>
                <h2 id={section.id}>{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </section>
            ))}
            <p>
              {kind === 'privacy' ? (
                <>
                  See also the <BlogLink href="/policy">site policy</BlogLink>.
                </>
              ) : (
                <>
                  See also the <BlogLink href="/privacy">privacy page</BlogLink>.
                </>
              )}
            </p>
          </article>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
