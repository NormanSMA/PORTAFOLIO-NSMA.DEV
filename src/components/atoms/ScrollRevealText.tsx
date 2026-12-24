import { useMemo, useRef } from 'react';
import { useMotion } from '../../hooks/useMotion';
import { gsap } from '../../lib/gsap';

export interface ScrollRevealTextProps {
  text: string;
  as?: 'p' | 'div' | 'span';
  className?: string;
  start?: string;
  end?: string;
  dimOpacity?: number;
}

// Progressively illuminates each word from dim to crisp as the visitor scrolls past (reversible, compositor-only).
// Screen readers read the whole sr-only sentence instead of fragmented word spans.
export function ScrollRevealText({
  text,
  as = 'p',
  className,
  start = 'top 86%',
  end = 'bottom 58%',
  dimOpacity = 0.22,
}: ScrollRevealTextProps) {
  const ref = useRef<HTMLElement>(null);
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);

  useMotion(
    ref,
    ({ noReducedMotion }) => {
      const el = ref.current;
      if (!noReducedMotion || !el) return;

      const wordEls = gsap.utils.toArray<HTMLElement>('[data-scroll-word]', el);
      if (wordEls.length === 0) return;

      gsap.fromTo(
        wordEls,
        { opacity: dimOpacity },
        {
          opacity: 1,
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start,
            end,
            scrub: 0.35,
          },
        },
      );
    },
    [text, start, end, dimOpacity],
  );

  const Tag = as;
  return (
    <Tag ref={ref as never} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <span key={`${index}-${word}`} data-scroll-word className="inline-block">
            {word}
            {index < words.length - 1 ? '\u00A0' : ''}
          </span>
        ))}
      </span>
    </Tag>
  );
}
