import { gsap, ScrollTrigger } from '../../../lib/gsap';

// The rail fills down to this line of the viewport; a step lights up as its top crosses it.
const readingLine = '65%';
const stepShift = 16;

// Returns the cleanup that clears the lit state, which lives in an attribute outside GSAP's revert.
export function progressProcess(process: HTMLElement): () => void {
  const list = process.querySelector<HTMLElement>('ol');
  const fill = process.querySelector('[data-process-fill]');
  const steps = gsap.utils.toArray<HTMLElement>('[data-process-step]', process);
  if (!list || !fill) return () => {};

  gsap.fromTo(
    fill,
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: 'none',
      transformOrigin: 'top center',
      scrollTrigger: { trigger: list, start: `top ${readingLine}`, end: `bottom ${readingLine}`, scrub: true },
    },
  );

  steps.forEach((step) => {
    gsap.fromTo(
      step,
      { opacity: 0.25, x: -stepShift, scale: 0.96, filter: 'blur(4px)' },
      {
        opacity: 1,
        x: 0,
        scale: 1,
        filter: 'blur(0px)',
        ease: 'none',
        scrollTrigger: { trigger: step, start: 'top 92%', end: 'top 62%', scrub: 0.35 },
      },
    );

    ScrollTrigger.create({
      trigger: step,
      start: `top ${readingLine}`,
      onEnter: () => step.setAttribute('data-lit', 'true'),
      onLeaveBack: () => step.removeAttribute('data-lit'),
    });
  });

  return () => steps.forEach((step) => step.removeAttribute('data-lit'));
}
