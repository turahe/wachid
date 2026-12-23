import { beforeEach, describe, expect, it } from 'vitest';
import { keepWorldHash, parseRoute } from '../routes';

describe('parseRoute', () => {
  it('maps homepage, blog listing, article, and unknown paths', () => {
    expect(parseRoute('/')).toEqual({ name: 'world' });
    expect(parseRoute('/blog')).toEqual({ name: 'blog' });
    expect(parseRoute('/blog/')).toEqual({ name: 'blog' });
    expect(parseRoute('/blog/the-queue-is-a-design-decision')).toEqual({
      name: 'article',
      slug: 'the-queue-is-a-design-decision',
    });
    expect(parseRoute('/privacy')).toEqual({ name: 'privacy' });
    expect(parseRoute('/privacy/')).toEqual({ name: 'privacy' });
    expect(parseRoute('/policy')).toEqual({ name: 'policy' });
    expect(parseRoute('/missing')).toEqual({ name: 'missing' });
  });
});

describe('keepWorldHash', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('rewrites leftover homepage hashes to #/world', () => {
    window.history.replaceState(null, '', '/#projects');
    keepWorldHash();
    expect(window.location.hash).toBe('#/world');
  });

  it('leaves blog paths alone', () => {
    window.history.replaceState(null, '', '/blog');
    keepWorldHash();
    expect(window.location.pathname).toBe('/blog');
    expect(window.location.hash).toBe('');
  });
});
