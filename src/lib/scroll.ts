import type Lenis from 'lenis';
import { motion, REDUCED_MOTION_QUERY } from '../config/motion';
import { gsap, ScrollTrigger } from './gsap';

// Inertial scrolling is for mouse and trackpad users who allow motion; touch keeps native scrolling.
const smoothScrollQuery = `${motion.media.noReducedMotion} and ${motion.media.finePointer}`;

let activeLenis: Lenis | null = null;

// matchMedia tears Lenis down and rebuilds it if the user changes either preference mid-session.
// Lenis and its CSS are fetched only when it will run, so touch screens never download them.
export function startSmoothScroll(): () => void {
  const mm = gsap.matchMedia();

  mm.add(smoothScrollQuery, () => {
    let stopped = false;
    let stop = () => {};

    Promise.all([import('lenis'), import('lenis/dist/lenis.css')]).then(([{ default: LenisClass }]) => {
      if (stopped) return;
      const lenis = new LenisClass({ autoRaf: false });
      const advance = (seconds: number) => lenis.raf(seconds * 1000);

      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(advance);
      // Lag smoothing would stretch Lenis time after a long frame and desync ScrollTrigger.
      gsap.ticker.lagSmoothing(0);
      activeLenis = lenis;

      stop = () => {
        gsap.ticker.remove(advance);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
        if (activeLenis === lenis) activeLenis = null;
      };
    });

    return () => {
      stopped = true;
      stop();
    };
  });

  return () => mm.revert();
}

export function scrollToSection(id: string): void {
  const section = document.getElementById(id);
  if (!section) return;

  if (activeLenis) {
    activeLenis.scrollTo(section);
    return;
  }

  const prefersReducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  section.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}
