import { BlogLink } from './BlogLink';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>Nur Wachid</p>
      <nav aria-label="Legal">
        <BlogLink href="/privacy">Privacy</BlogLink>
        <BlogLink href="/policy">Policy</BlogLink>
      </nav>
    </footer>
  );
}
