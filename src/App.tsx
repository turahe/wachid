import { useEffect, useState } from 'react';
import SeoHead from './components/SeoHead';
import PortfolioWorld from './sections/PortfolioWorld';
import { ThemeProvider } from './context/ThemeContext';
import BlogPage from './pages/BlogPage';
import BlogDetailPage from './pages/BlogDetailPage';
import LegalPage from './pages/LegalPage';
import { BlogNav } from './components/blog/BlogNav';
import { SiteFooter } from './components/blog/SiteFooter';
import { keepWorldHash, parseRoute, type Route } from './router/routes';

export default function App() {
  const [route, setRoute] = useState<Route>(() =>
    typeof window === 'undefined' ? { name: 'world' } : parseRoute(),
  );

  useEffect(() => {
    const sync = () => {
      keepWorldHash();
      setRoute(parseRoute());
    };
    sync();
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  return (
    <ThemeProvider>
      {route.name === 'world' ? (
        <>
          <SeoHead
            canonicalPath="/#/world"
            ogImage="/og.svg"
            title="Nur Wachid — Scroll World · Systems · Infrastructure · AI"
          />
          <PortfolioWorld />
        </>
      ) : null}
      {route.name === 'blog' ? <BlogPage /> : null}
      {route.name === 'article' ? <BlogDetailPage slug={route.slug} /> : null}
      {route.name === 'privacy' ? <LegalPage kind="privacy" /> : null}
      {route.name === 'policy' ? <LegalPage kind="policy" /> : null}
      {route.name === 'missing' ? (
        <div className="blog-shell">
          <SeoHead
            title="Page not found · Nur Wachid"
            description="That page does not exist."
            canonicalPath={window.location.pathname}
          />
          <BlogNav />
          <main className="blog-missing">
            <h1>Page not found</h1>
            <p>The address does not match a page on this site.</p>
            <p>
              <a href="/#/world">Return to the world</a>
              {' · '}
              <a href="/blog">Open the blog</a>
            </p>
          </main>
          <SiteFooter />
        </div>
      ) : null}
    </ThemeProvider>
  );
}
