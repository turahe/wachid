import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";

interface BlogLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: ReactNode;
}

export function BlogLink({ href, children, ...rest }: BlogLinkProps) {
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}
