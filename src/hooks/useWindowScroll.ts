type ScrollListener = (scrollY: number) => void;

const listeners = new Set<ScrollListener>();

function handleScroll() {
  const currentY = window.scrollY;
  listeners.forEach((listener) => listener(currentY));
}

// Single shared passive window.scroll listener for hooks like useScrollPast and useHideOnScroll.
export function subscribeWindowScroll(listener: ScrollListener): () => void {
  if (typeof window === 'undefined') return () => {};

  if (listeners.size === 0) {
    window.addEventListener('scroll', handleScroll, { passive: true });
  }
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener('scroll', handleScroll);
    }
  };
}
