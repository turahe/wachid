import type { ArticleBlock } from '../../blog/types';

export function BlogTableOfContents({ content }: { content: ArticleBlock[] }) {
  const headings = content.filter(
    (block): block is Extract<ArticleBlock, { type: 'h2' | 'h3' | 'h4' | 'h5' | 'h6' }> =>
      block.type === 'h2' || block.type === 'h3',
  );

  if (headings.length < 2) return null;

  return (
    <nav className="blog-toc" aria-label="Table of contents">
      <p>On this page</p>
      <ol>
        {headings.map((heading) => (
          <li key={heading.id} className={heading.type === 'h3' ? 'is-sub' : undefined}>
            <a href={`#${heading.id}`}>{heading.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
