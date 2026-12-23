export const WORLD_HASH = '#/world';

export type Route =
  | { name: 'world' }
  | { name: 'blog' }
  | { name: 'article'; slug: string }
  | { name: 'privacy' }
  | { name: 'policy' }
  | { name: 'missing' };

export function parseRoute(pathname = window.location.pathname): Route {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/blog') return { name: 'blog' };
  const article = path.match(/^\/blog\/([^/]+)$/);
  if (article) return { name: 'article', slug: decodeURIComponent(article[1]) };
  if (path === '/privacy') return { name: 'privacy' };
  if (path === '/policy') return { name: 'policy' };
  if (path === '/') return { name: 'world' };
  return { name: 'missing' };
}

export function keepWorldHash(): void {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path !== '/') return;
  const hash = window.location.hash || '';
  if (hash === WORLD_HASH || hash === '#sw-top') return;
  const next = `${window.location.pathname}${window.location.search}${WORLD_HASH}`;
  window.history.replaceState(null, '', next);
}
