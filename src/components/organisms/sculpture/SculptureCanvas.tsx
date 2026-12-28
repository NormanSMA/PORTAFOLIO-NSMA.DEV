import { useEffect, useRef } from 'react';
import { REDUCED_MOTION_QUERY } from '../../../config/motion';
import type { SculptureEngine } from './sculptureEngine';

// Fixed atmospheric 3D WebGL backdrop behind all acts. Lazy-loads OGL only on motion-allowed clients.
export function SculptureCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    let cancelled = false;
    let engine: SculptureEngine | null = null;

    import('./sculptureEngine').then(({ createSculptureEngine }) => {
      if (cancelled) return;
      engine = createSculptureEngine(canvas);
    });

    return () => {
      cancelled = true;
      engine?.destroy();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(46% 42% at 50% 42%, rgb(37 99 235 / 0.16), transparent 72%)',
        }}
      />
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
