import { useEffect, useState } from 'react';
import { subscribeWindowScroll } from './useWindowScroll';

export function useScrollPast(threshold: number): boolean {
  const [isPast, setIsPast] = useState(false);

  useEffect(() => {
    const update = (scrollY: number) => setIsPast(scrollY > threshold);

    update(window.scrollY);
    return subscribeWindowScroll(update);
  }, [threshold]);

  return isPast;
}
