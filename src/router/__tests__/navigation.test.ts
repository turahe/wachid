import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isModifiedClick, navigate } from '../navigation';

describe('navigation helpers', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/blog');
  });

  it('pushes a new path and notifies listeners', () => {
    const listener = vi.fn();
    window.addEventListener('popstate', listener);
    navigate('/blog/the-queue-is-a-design-decision');
    expect(window.location.pathname).toBe('/blog/the-queue-is-a-design-decision');
    expect(listener).toHaveBeenCalled();
    window.removeEventListener('popstate', listener);
  });

  it('does not push when the destination is already current', () => {
    const spy = vi.spyOn(window.history, 'pushState');
    navigate('/blog');
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it('treats modified clicks as browser-native navigation', () => {
    expect(isModifiedClick({ metaKey: true, ctrlKey: false, shiftKey: false, altKey: false, button: 0 })).toBe(true);
    expect(isModifiedClick({ metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, button: 0 })).toBe(false);
  });
});
