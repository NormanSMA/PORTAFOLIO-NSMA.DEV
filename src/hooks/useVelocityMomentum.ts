import { useEffect, type RefObject } from 'react';
import { REDUCED_MOTION_QUERY } from '../config/motion';
import { getScrollMetrics } from '../lib/scrollMetrics';
import { observeVisibility } from '../lib/visibility';

// Adds subtle physical skewY/y momentum to elements marked with [data-kinetic-block] inside a section
// whenever the visitor scrolls fast, settling smoothly back to rest when idle.
export function useVelocityMomentum(containerRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    const targets = Array.from(container.querySelectorAll<HTMLElement>('[data-kinetic-block]'));
    if (targets.length === 0) return;

    let visible = false;
    let rafId = 0;
    let currentSkew = 0;
    let currentY = 0;

    const tick = () => {
      if (!visible) {
        rafId = 0;
        return;
      }

      const { velocity } = getScrollMetrics();
      const targetSkew = Math.max(-2.8, Math.min(2.8, velocity * -3.4));
      const targetY = Math.max(-18, Math.min(18, velocity * -20));

      currentSkew += (targetSkew - currentSkew) * 0.14;
      currentY += (targetY - currentY) * 0.14;

      const settled = Math.abs(currentSkew) < 0.02 && Math.abs(currentY) < 0.12 && Math.abs(velocity) < 0.005;
      if (settled) {
        if (currentSkew !== 0 || currentY !== 0) {
          currentSkew = 0;
          currentY = 0;
          targets.forEach((el) => {
            el.style.transform = '';
          });
        }
      } else {
        const transform = `translate3d(0, ${currentY.toFixed(2)}px, 0) skewY(${currentSkew.toFixed(3)}deg)`;
        targets.forEach((el) => {
          el.style.transform = transform;
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    const stopObserve = observeVisibility(container, (isVisible) => {
      visible = isVisible;
      if (isVisible && !rafId) {
        rafId = requestAnimationFrame(tick);
      } else if (!isVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    });

    return () => {
      stopObserve();
      if (rafId) cancelAnimationFrame(rafId);
      targets.forEach((el) => {
        el.style.transform = '';
      });
    };
  }, [containerRef]);
}
