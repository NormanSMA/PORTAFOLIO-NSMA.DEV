import { describe, expect, it, vi } from 'vitest';

vi.mock('./gsap', () => ({
  gsap: {
    set: vi.fn(),
    to: vi.fn(),
    fromTo: vi.fn(),
  },
  ScrollTrigger: {
    batch: vi.fn(),
  },
}));

import { gsap, ScrollTrigger } from './gsap';
import { revealBatch, revealGroup } from './reveal';

describe('reveal helpers', () => {
  it('revealBatch skips empty lists', () => {
    vi.clearAllMocks();
    revealBatch([]);
    expect(gsap.set).not.toHaveBeenCalled();
    expect(ScrollTrigger.batch).not.toHaveBeenCalled();
  });

  it('revealBatch sets initial state and clears opacity/transform on enter', () => {
    vi.clearAllMocks();
    const el = document.createElement('div');
    revealBatch([el], { y: 16, stagger: 0.1 });

    expect(gsap.set).toHaveBeenCalledWith([el], { opacity: 0, y: 16 });
    expect(ScrollTrigger.batch).toHaveBeenCalledTimes(1);
    const [, config] = vi.mocked(ScrollTrigger.batch).mock.calls[0];
    config.onEnter?.([el], []);
    expect(gsap.to).toHaveBeenCalledWith(
      [el],
      expect.objectContaining({ opacity: 1, y: 0, stagger: 0.1, clearProps: 'opacity,transform' }),
    );
  });

  it('revealGroup skips containers without [data-reveal] children', () => {
    vi.clearAllMocks();
    const container = document.createElement('div');
    revealGroup(container);
    expect(gsap.fromTo).not.toHaveBeenCalled();
  });

  it('revealGroup animates [data-reveal] descendants once with clearProps', () => {
    vi.clearAllMocks();
    const container = document.createElement('div');
    const child = document.createElement('h2');
    child.setAttribute('data-reveal', '');
    container.appendChild(child);

    revealGroup(container, 'top 75%');
    expect(gsap.fromTo).toHaveBeenCalledTimes(1);
    const [, fromVars, toVars] = vi.mocked(gsap.fromTo).mock.calls[0];
    expect(fromVars).toMatchObject({ opacity: 0 });
    expect(toVars).toMatchObject({
      opacity: 1,
      y: 0,
      clearProps: 'opacity,transform',
      scrollTrigger: { trigger: container, start: 'top 75%', once: true },
    });
  });
});
