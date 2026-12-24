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
