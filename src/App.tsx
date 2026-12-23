import { useEffect, useState } from 'react';
import SeoHead from './components/SeoHead';
import PortfolioWorld from './sections/PortfolioWorld';
import { ThemeProvider } from './context/ThemeContext';
import BlogPage from './pages/BlogPage';
import BlogDetailPage from './pages/BlogDetailPage';

const WORLD_HASH = '#/world';

type Route =
  | { name: 'world' }
  | { name: 'blog' }
  | { name: 'article'; slug: string }
  | { name: 'missing' };

function parseRoute(): Route {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/blog') return { name: 'blog' };
  const article = path.match(/^\/blog\/([^/]+)$/);
  if (article) return { name: 'article', slug: decodeURIComponent(article[1]) };
  if (path === '/') return { name: 'world' };
  return { name: 'missing' };
}

function keepWorldHash() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path !== '/') return;
  const hash = window.location.hash || '';
  if (hash === WORLD_HASH || hash === '#sw-top') return;
  const next = `${window.location.pathname}${window.location.search}${WORLD_HASH}`;
  window.history.replaceState(null, '', next);
}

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
      {route.name === 'missing' ? (
        <div className="blog-shell">
          <SeoHead
            title="Page not found · Nur Wachid"
            description="That page does not exist."
            canonicalPath={window.location.pathname}
          />
          <main className="blog-missing">
            <h1>Page not found</h1>
            <p>The address does not match a page on this site.</p>
            <p>
              <a href="/#/world">Return to the world</a>
              {' · '}
              <a href="/blog">Open the blog</a>
            </p>
          </main>
        </div>
      ) : null}
    </ThemeProvider>
  );
}
