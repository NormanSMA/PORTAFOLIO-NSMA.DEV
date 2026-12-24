import { motion } from '../config/motion';
import { gsap, ScrollTrigger } from './gsap';

export interface RevealBatchOptions {
  y?: number;
  scale?: number | ((index: number, element: HTMLElement) => number);
  stagger?: number;
  start?: string;
}

// Reveals elements in scroll-synced batches and clears inline opacity/transform when done so CSS stays authoritative.
export function revealBatch(elements: HTMLElement[], options: RevealBatchOptions = {}): void {
  if (elements.length === 0) return;
  const {
    y = motion.offset.reveal,
    scale,
    stagger = motion.stagger.base,
    start = motion.scrollStart.reveal,
  } = options;

  gsap.set(elements, {
    opacity: 0,
    y,
    ...(scale === undefined ? {} : { scale }),
  });

  ScrollTrigger.batch(elements, {
    start,
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        ...(scale === undefined ? {} : { scale: 1 }),
        duration: motion.duration.base,
        ease: motion.ease.out.gsap,
        stagger,
        clearProps: 'opacity,transform',
        overwrite: true,
      }),
  });
}

// Reveals all [data-reveal] descendants inside a container together once the container enters the viewport.
export function revealGroup(group: HTMLElement, start: string = motion.scrollStart.reveal): void {
  const targets = group.querySelectorAll('[data-reveal]');
  if (targets.length === 0) return;

  gsap.fromTo(
    targets,
    { y: motion.offset.reveal, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: motion.duration.base,
      ease: motion.ease.out.gsap,
      stagger: motion.stagger.base,
      clearProps: 'opacity,transform',
      scrollTrigger: { trigger: group, start, once: true },
    },
  );
}

export interface ScrubFocusOptions {
  trigger?: HTMLElement;
  start?: string;
  end?: string;
  scrub?: number | boolean;
  opacity?: number;
  scale?: number;
  y?: number;
  x?: number;
  blur?: number;
  stagger?: number;
}

// Progressively brings elements from dimmed/scaled/blurred to crisp and seated as the visitor scrolls past.
// Reversible on scroll-up. Pass blur: 0 for 3D containers (preserve-3d) where CSS filter would flatten depth.
export function scrubFocus(targets: HTMLElement | HTMLElement[] | null, options: ScrubFocusOptions = {}): void {
  if (!targets) return;
  const list = Array.isArray(targets) ? targets : [targets];
  if (list.length === 0) return;

  const {
    trigger = list[0],
    start = 'top 92%',
    end = 'top 58%',
    scrub = 0.45,
    opacity = 0.2,
    scale = 0.93,
    y = 26,
    x = 0,
    blur = 6,
    stagger = 0,
  } = options;

  const fromVars: gsap.TweenVars = { opacity, scale, y, x };
  const toVars: gsap.TweenVars = {
    opacity: 1,
    scale: 1,
    y: 0,
    x: 0,
    ease: 'none',
    ...(stagger > 0 ? { stagger } : {}),
    scrollTrigger: {
      trigger,
      start,
      end,
      scrub,
    },
  };

  if (blur > 0) {
    fromVars.filter = `blur(${blur}px)`;
    toVars.filter = 'blur(0px)';
  }

  gsap.fromTo(list, fromVars, toVars);
}
