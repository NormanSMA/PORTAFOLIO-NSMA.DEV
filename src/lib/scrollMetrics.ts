export interface ScrollMetrics {
  progress: number;
  velocity: number;
  direction: 1 | -1;
  scrollY: number;
  activeId: string;
}

type SectionListener = (id: string) => void;
type ProgressListener = (metrics: ScrollMetrics) => void;

const metrics: ScrollMetrics = {
  progress: 0,
  velocity: 0,
  direction: 1,
  scrollY: 0,
  activeId: 'home',
};

const sectionListeners = new Set<SectionListener>();
const progressListeners = new Set<ProgressListener>();

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function getScrollMetrics(): Readonly<ScrollMetrics> {
  return metrics;
}

export function updateScrollMetrics(partial: Partial<Omit<ScrollMetrics, 'activeId'>>): void {
  if (partial.scrollY !== undefined) metrics.scrollY = Math.max(0, partial.scrollY);
  if (partial.progress !== undefined) metrics.progress = clamp(partial.progress, 0, 1);
  if (partial.velocity !== undefined) metrics.velocity = clamp(partial.velocity, -1, 1);
  if (partial.direction !== undefined) metrics.direction = partial.direction;
  progressListeners.forEach((listener) => listener(metrics));
}

export function subscribeScrollMetrics(listener: ProgressListener): () => void {
  progressListeners.add(listener);
  return () => {
    progressListeners.delete(listener);
  };
}

export function getActiveSectionId(): string {
  return metrics.activeId;
}

export function setActiveSectionId(id: string): void {
  if (!id || id === metrics.activeId) return;
  metrics.activeId = id;
  sectionListeners.forEach((listener) => listener(id));
}

export function subscribeActiveSection(listener: SectionListener): () => void {
  sectionListeners.add(listener);
  return () => {
    sectionListeners.delete(listener);
  };
}

// Tracks native scroll on touch/mobile (or when Lenis is inactive) with smooth velocity decay.
export function startNativeScrollTracking(): () => void {
  if (typeof window === 'undefined') return () => {};

  let lastY = window.scrollY;
  let lastTime = performance.now();
  let decayRaf = 0;

  const measure = () => {
    const y = window.scrollY;
    const now = performance.now();
    const dt = Math.max(now - lastTime, 16);
    const dy = y - lastY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const rawVelocity = (dy / dt) * 0.65;

    lastY = y;
    lastTime = now;

    updateScrollMetrics({
      scrollY: y,
      progress: y / maxScroll,
      velocity: rawVelocity,
      direction: dy < -0.5 ? -1 : dy > 0.5 ? 1 : metrics.direction,
    });

    if (!decayRaf) {
      decayRaf = requestAnimationFrame(decay);
    }
  };

  const decay = () => {
    decayRaf = 0;
    if (Math.abs(metrics.velocity) < 0.004) {
      if (metrics.velocity !== 0) updateScrollMetrics({ velocity: 0 });
      return;
    }
    updateScrollMetrics({ velocity: metrics.velocity * 0.86 });
    decayRaf = requestAnimationFrame(decay);
  };

  measure();
  window.addEventListener('scroll', measure, { passive: true });
  window.addEventListener('resize', measure, { passive: true });

  return () => {
    window.removeEventListener('scroll', measure);
    window.removeEventListener('resize', measure);
    if (decayRaf) cancelAnimationFrame(decayRaf);
  };
}
