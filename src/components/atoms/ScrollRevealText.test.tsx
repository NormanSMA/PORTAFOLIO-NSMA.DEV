import { useEffect } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const motionState = vi.hoisted(() => ({ noReducedMotion: true }));

vi.mock('../../hooks/useMotion', () => ({
  useMotion: (_ref: unknown, setup: (ctx: { noReducedMotion: boolean; desktop: boolean; mobile: boolean }) => void) => {
    useEffect(() => {
      setup({ noReducedMotion: motionState.noReducedMotion, desktop: true, mobile: false });
    }, [setup]);
  },
}));

vi.mock('../../lib/gsap', () => {
  const fromTo = vi.fn();
  return {
    gsap: {
      fromTo,
      utils: {
        toArray: (selector: string, scope: Element | null) =>
          scope ? Array.from(scope.querySelectorAll(selector)) : [],
      },
    },
  };
});

import { gsap } from '../../lib/gsap';
import { ScrollRevealText } from './ScrollRevealText';

describe('ScrollRevealText', () => {
  it('renders full text for screen readers and splits words visually as aria-hidden', () => {
    motionState.noReducedMotion = false;
    const { container } = render(<ScrollRevealText text="Hola mundo real" />);

    const srOnly = screen.getByText('Hola mundo real');
    expect(srOnly.className).toContain('sr-only');

    const ariaHidden = container.querySelector('[aria-hidden="true"]');
    expect(ariaHidden).not.toBeNull();
    expect(container.querySelectorAll('[data-scroll-word]')).toHaveLength(3);
  });

  it('skips scroll scrub animation when reduced motion is preferred', () => {
    vi.mocked(gsap.fromTo).mockClear();
    motionState.noReducedMotion = false;

    render(<ScrollRevealText text="Texto estático" />);
    expect(gsap.fromTo).not.toHaveBeenCalled();
  });

  it('registers scrubbed opacity tween when motion is allowed', () => {
    vi.mocked(gsap.fromTo).mockClear();
    motionState.noReducedMotion = true;

    render(<ScrollRevealText text="Texto animado ahora" start="top 80%" end="bottom 60%" dimOpacity={0.2} />);
    expect(gsap.fromTo).toHaveBeenCalledTimes(1);
    const [, fromVars, toVars] = vi.mocked(gsap.fromTo).mock.calls[0];
    expect(fromVars).toMatchObject({ opacity: 0.2 });
    expect(toVars).toMatchObject({
      opacity: 1,
      ease: 'none',
      scrollTrigger: expect.objectContaining({ start: 'top 80%', end: 'bottom 60%', scrub: 0.35 }),
    });
  });
});
