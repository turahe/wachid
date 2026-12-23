import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { isModifiedClick, navigate } from '../../router/navigation';

interface BlogLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: ReactNode;
}

export function BlogLink({ href, children, onClick, ...rest }: BlogLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || isModifiedClick(event)) return;
    if (!href.startsWith('/')) return;
    event.preventDefault();
    navigate(href);
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
