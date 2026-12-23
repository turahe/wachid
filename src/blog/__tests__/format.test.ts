import { describe, expect, it } from 'vitest';
import { formatArticleDate, readingLabel } from '../format';

describe('blog format helpers', () => {
  it('formats an ISO date for article cards', () => {
    expect(formatArticleDate('2026-11-18')).toBe('Nov 18, 2026');
    expect(formatArticleDate('2026-11-18T00:00:00Z')).toBe('Nov 18, 2026');
  });

  it('labels reading time in minutes', () => {
    expect(readingLabel(8)).toBe('8 min read');
  });
});
