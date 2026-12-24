import "@testing-library/jest-dom/vitest";
import { createElement, type AnchorHTMLAttributes, type ReactNode } from "react";
import { beforeEach, vi } from "vitest";
import { resetBlogApiCache } from "../blog/api";
import { installBlogApiMock } from "./blogApiMock";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode }) =>
    createElement("a", { href, ...rest }, children),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: (href: string) => {
      window.history.replaceState(null, "", href);
    },
    push: (href: string) => {
      window.history.pushState(null, "", href);
    },
    prefetch: () => undefined,
  }),
  usePathname: () => window.location.pathname,
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

installBlogApiMock();

beforeEach(() => {
  resetBlogApiCache();
});

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => undefined,
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: query === "(prefers-color-scheme: dark)",
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
    onchange: null,
  }),
});
