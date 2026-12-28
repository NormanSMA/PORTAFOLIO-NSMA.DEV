import type Lenis from 'lenis';
import { motion, REDUCED_MOTION_QUERY } from '../config/motion';
import { gsap, ScrollTrigger } from './gsap';
import { startNativeScrollTracking, updateScrollMetrics } from './scrollMetrics';

// Inertial scrolling is for mouse and trackpad users who allow motion; touch keeps native scrolling.
const smoothScrollQuery = `${motion.media.noReducedMotion} and ${motion.media.finePointer}`;

let activeLenis: Lenis | null = null;
let stopNativeFallback: (() => void) | null = null;

// matchMedia tears Lenis down and rebuilds it if the user changes either preference mid-session.
// Lenis and its CSS are fetched only when it will run, so touch screens never download them.
export function startSmoothScroll(): () => void {
  const mm = gsap.matchMedia();

  // Touch / reduced-motion users keep native scrolling while still feeding scrollMetrics.
  const ensureNativeTracking = () => {
    if (!activeLenis && !stopNativeFallback) {
      stopNativeFallback = startNativeScrollTracking();
    }
  };

  const clearNativeTracking = () => {
    stopNativeFallback?.();
    stopNativeFallback = null;
  };

  ensureNativeTracking();

  mm.add(smoothScrollQuery, () => {
    let stopped = false;
    let stop = () => {};

    Promise.all([import('lenis'), import('lenis/dist/lenis.css')]).then(([{ default: LenisClass }]) => {
      if (stopped) return;
      clearNativeTracking();

      const lenis = new LenisClass({
        autoRaf: false,
        lerp: 0.095,
        wheelMultiplier: 0.95,
      });
      const advance = (seconds: number) => lenis.raf(seconds * 1000);

      lenis.on('scroll', (event) => {
        ScrollTrigger.update();
        updateScrollMetrics({
          scrollY: event.scroll,
          progress: event.progress,
          velocity: Math.max(-1, Math.min(1, event.velocity / 40)),
          direction: event.direction < 0 ? -1 : 1,
        });
      });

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
      ensureNativeTracking();
    };
  });

  return () => {
    mm.revert();
    clearNativeTracking();
  };
}

export function setSmoothScrollPaused(paused: boolean): void {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = paused ? 'hidden' : '';
  }
  if (!activeLenis) return;
  if (paused) activeLenis.stop();
  else activeLenis.start();
}

export function scrollToY(y: number, immediate = false): void {
  const target = Math.max(0, y);
  if (activeLenis) {
    activeLenis.scrollTo(target, { immediate });
    return;
  }
  const prefersReducedMotion =
    typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
  window.scrollTo({
    top: target,
    behavior: immediate || prefersReducedMotion ? 'auto' : 'smooth',
  });
}

export function scrollToSection(id: string): void {
  const section = document.getElementById(id);
  if (!section) return;

  if (activeLenis) {
    activeLenis.scrollTo(section, { offset: 0 });
    return;
  }

  const prefersReducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  section.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}
