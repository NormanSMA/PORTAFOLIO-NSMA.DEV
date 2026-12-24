import { afterEach, describe, expect, it, vi } from 'vitest';
import { observeVisibility } from './visibility';

describe('observeVisibility', () => {
  const originalIO = globalThis.IntersectionObserver;

  afterEach(() => {
    globalThis.IntersectionObserver = originalIO;
    Object.defineProperty(document, 'hidden', { value: false, configurable: true });
  });

  it('combines IntersectionObserver and document.visibilitychange', () => {
    let triggerEntry: ((entries: Array<{ isIntersecting: boolean }>) => void) | undefined;
    const disconnect = vi.fn();

    class MockIO {
      constructor(cb: (entries: Array<{ isIntersecting: boolean }>) => void) {
        triggerEntry = cb;
      }
      observe() {}
      disconnect() {
        disconnect();
      }
    }

    globalThis.IntersectionObserver = MockIO as unknown as typeof IntersectionObserver;

    const el = document.createElement('div');
    const onChange = vi.fn();
    const stop = observeVisibility(el, onChange);

    expect(onChange).toHaveBeenLastCalledWith(false);

    triggerEntry?.([{ isIntersecting: true }]);
    expect(onChange).toHaveBeenLastCalledWith(true);

    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(onChange).toHaveBeenLastCalledWith(false);

    Object.defineProperty(document, 'hidden', { value: false, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(onChange).toHaveBeenLastCalledWith(true);

    stop();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
