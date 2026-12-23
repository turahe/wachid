import '@testing-library/jest-dom/vitest';
import { beforeEach } from 'vitest';
import { resetBlogApiCache } from '../blog/api';
import { installBlogApiMock } from './blogApiMock';

installBlogApiMock();

beforeEach(() => {
  resetBlogApiCache();
});

Object.defineProperty(window, 'scrollTo', {
  writable: true,
  value: () => undefined,
});

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: query === '(prefers-color-scheme: dark)',
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
    onchange: null,
  }),
});
