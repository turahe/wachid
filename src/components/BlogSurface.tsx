"use client";

import { useEffect, type ReactNode } from "react";

export function BlogSurface({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.dataset.blog = "on";
    return () => {
      delete document.documentElement.dataset.blog;
    };
  }, []);

  return children;
}
