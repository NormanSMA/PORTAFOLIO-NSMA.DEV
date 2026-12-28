import { useEffect, useRef, useState } from 'react';
import { motion } from '../../config/motion';
import { useLanguage } from '../../hooks/useLanguage';
import { gsap } from '../../lib/gsap';
import { cn } from '../../utils/helpers';

type CursorKind = 'scroll' | 'explore' | 'viewCase' | 'open';

const CURSOR_KEY: Record<CursorKind, string> = {
  scroll: 'common.cursor.scroll',
  explore: 'common.cursor.explore',
  viewCase: 'common.cursor.viewCase',
  open: 'common.cursor.open',
};

function isCursorKind(value: string | undefined): value is CursorKind {
  return value === 'scroll' || value === 'explore' || value === 'viewCase' || value === 'open';
}

// Desktop-only magnetic cursor with contextual label pill for elements marked with data-cursor.
export function KineticCursor() {
  const { t } = useLanguage();
  const [enabled, setEnabled] = useState(false);
  const [labelKey, setLabelKey] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const query = `${motion.media.finePointer} and ${motion.media.noReducedMotion}`;
    const mq = window.matchMedia(query);
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const node = dotRef.current;
    if (!node) return;

    const moveX = gsap.quickTo(node, 'x', { duration: 0.24, ease: 'power3.out' });
    const moveY = gsap.quickTo(node, 'y', { duration: 0.24, ease: 'power3.out' });

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      moveX(event.clientX);
      moveY(event.clientY);
      setVisible(true);
    };

    const onOver = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      const kind = target?.dataset.cursor;
      setLabelKey(isCursorKind(kind) ? CURSOR_KEY[kind] : null);
    };

    const onLeave = () => {
      setVisible(false);
      setLabelKey(null);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isExpanded = Boolean(labelKey);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed left-0 top-0 z-intro -translate-x-1/2 -translate-y-1/2 transition-opacity duration-fast ease-out',
        visible ? 'opacity-100' : 'opacity-0',
      )}
    >
      <div
        className={cn(
          'flex items-center justify-center rounded-pill border transition-all duration-fast ease-out',
          isExpanded
            ? 'h-9 min-w-[5.5rem] border-primary-300/70 bg-primary-600/95 px-3.5 text-fg shadow-raised'
            : 'h-3 w-3 border-primary-300/80 bg-primary-400/90',
        )}
      >
        {isExpanded && labelKey && (
          <span className="whitespace-nowrap font-mono text-[10px] font-medium uppercase tracking-[0.16em]">
            {t(labelKey)}
          </span>
        )}
      </div>
    </div>
  );
}
