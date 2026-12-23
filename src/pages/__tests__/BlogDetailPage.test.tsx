import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import BlogDetailPage from '../BlogDetailPage';

describe('BlogDetailPage', () => {
  it('renders a published article with reading tools', async () => {
    render(<BlogDetailPage slug="the-queue-is-a-design-decision" />);

    expect(await screen.findByRole('heading', { level: 1, name: 'The queue is a design decision' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Table of contents' })).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Reading progress' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Blog' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Related articles' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Previous and next articles' })).toBeInTheDocument();
    await waitFor(() => {
      expect(document.title).toBe('The queue is a design decision · Nur Wachid');
    });
  });

  it('shows a not-found state for an unknown slug', async () => {
    render(<BlogDetailPage slug="does-not-exist" />);
    expect(await screen.findByRole('heading', { name: 'Article not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Blog' })).toBeInTheDocument();
  });
});
