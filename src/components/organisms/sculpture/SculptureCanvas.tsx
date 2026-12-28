import { useEffect, useRef, useState } from 'react';
import { REDUCED_MOTION_QUERY } from '../../../config/motion';
import type { SculptureEngine } from './sculptureEngine';

// Fixed full-viewport pixel-matrix backdrop behind all acts. Lazy-loads OGL only on motion-allowed clients.
export function SculptureCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    let cancelled = false;
    let engine: SculptureEngine | null = null;

    import('./sculptureEngine').then(({ createSculptureEngine }) => {
      if (cancelled) return;
      engine = createSculptureEngine(canvas);
      if (engine) setWebglReady(true);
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
      {/* Static CSS cobalt dot-matrix fallback for SSR, prefers-reduced-motion, and non-WebGL clients. */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${webglReady ? 'opacity-0' : 'opacity-100'}`}
        style={{
          backgroundImage:
            'radial-gradient(rgb(59 130 246 / 0.24) 1.5px, transparent 1.5px), radial-gradient(50% 44% at 50% 42%, rgb(37 99 235 / 0.14), transparent 72%)',
          backgroundSize: '12px 12px, 100% 100%',
        }}
      />
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
