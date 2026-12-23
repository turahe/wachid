import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

vi.mock('../sections/PortfolioWorld', () => ({
  default: () => <div>World mock</div>,
}));

describe('App routing', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('renders the world on the homepage', async () => {
    render(<App />);
    expect(await screen.findByText('World mock')).toBeInTheDocument();
    expect(window.location.hash).toBe('#/world');
  });

  it('renders the blog listing on /blog', async () => {
    window.history.replaceState(null, '', '/blog');
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Notes from the stack' })).toBeInTheDocument();
  });

  it('renders an article on /blog/:slug', async () => {
    window.history.replaceState(null, '', '/blog/readiness-is-not-liveness');
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Readiness is not liveness' })).toBeInTheDocument();
  });

  it('renders a missing-page state for unknown paths', async () => {
    window.history.replaceState(null, '', '/nope');
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('renders the privacy page', async () => {
    window.history.replaceState(null, '', '/privacy');
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Privacy' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Theme stored on your device' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Legal' })).toBeInTheDocument();
  });

  it('renders the policy page', async () => {
    window.history.replaceState(null, '', '/policy');
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Policy' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Browsing is not an engagement' })).toBeInTheDocument();
  });
});
