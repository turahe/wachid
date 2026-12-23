import { render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import SeoHead from '../SeoHead';

describe('SeoHead', () => {
  beforeEach(() => {
    document.head.innerHTML = '<meta property="og:type" content="website" />';
    document.title = '';
  });

  it('updates every matching Open Graph type tag for articles', async () => {
    const duplicate = document.createElement('meta');
    duplicate.setAttribute('property', 'og:type');
    duplicate.setAttribute('content', 'website');
    document.head.appendChild(duplicate);

    render(
      <SeoHead
        title="The queue is a design decision · Nur Wachid"
        description="Why a queue is a contract."
        canonicalPath="/blog/the-queue-is-a-design-decision"
        ogType="article"
      />,
    );

    await waitFor(() => {
      const types = [...document.head.querySelectorAll('meta[property="og:type"]')].map(
        (el) => el.getAttribute('content'),
      );
      expect(types.length).toBeGreaterThan(0);
      expect(types.every((value) => value === 'article')).toBe(true);
    });
    expect(document.title).toBe('The queue is a design decision · Nur Wachid');
  });
});
