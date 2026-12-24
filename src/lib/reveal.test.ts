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
import { revealBatch, revealGroup, scrubFocus } from './reveal';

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

  it('scrubFocus skips null and empty targets', () => {
    vi.clearAllMocks();
    scrubFocus(null);
    scrubFocus([]);
    expect(gsap.fromTo).not.toHaveBeenCalled();
  });

  it('scrubFocus animates opacity, scale, y, and blur with reversible scroll scrub', () => {
    vi.clearAllMocks();
    const el = document.createElement('div');
    scrubFocus(el, { blur: 6, scale: 0.9, y: 24, opacity: 0.2, start: 'top 90%', end: 'top 50%', scrub: 0.4 });

    expect(gsap.fromTo).toHaveBeenCalledTimes(1);
    const [, fromVars, toVars] = vi.mocked(gsap.fromTo).mock.calls[0];
    expect(fromVars).toMatchObject({ opacity: 0.2, scale: 0.9, y: 24, filter: 'blur(6px)' });
    expect(toVars).toMatchObject({
      opacity: 1,
      scale: 1,
      y: 0,
      filter: 'blur(0px)',
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 50%', scrub: 0.4 },
    });
  });

  it('scrubFocus omits filter completely when blur is 0 (safe for preserve-3d)', () => {
    vi.clearAllMocks();
    const el = document.createElement('div');
    scrubFocus(el, { blur: 0, scale: 0.9 });

    const [, fromVars, toVars] = vi.mocked(gsap.fromTo).mock.calls[0];
    expect(fromVars).not.toHaveProperty('filter');
    expect(toVars).not.toHaveProperty('filter');
  });
});
