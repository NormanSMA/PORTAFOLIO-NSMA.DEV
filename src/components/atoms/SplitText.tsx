import { useEffect, useRef, type CSSProperties, type ElementType } from 'react';
import { gsap } from '../../lib/gsap';

type SplitTextProps = {
  text: string;
  tag?: string;
  className?: string;
  delay?: number; // ms
  duration?: number; // seconds
  ease?: string;
  splitType?: 'chars' | 'words';
  from?: gsap.TweenVars;
  to?: gsap.TweenVars;
  textAlign?: 'left' | 'center' | 'right';
  animateOn?: 'mount';
  onLetterAnimationComplete?: () => void;
};

export default function SplitText({
  text,
  tag = 'p',
  className = '',
  delay = 50,
  duration = 0.6,
  ease = 'power3.out',
  splitType = 'chars',
  from = { opacity: 0, y: 20 },
  to = { opacity: 1, y: 0 },
  textAlign = 'center',
  onLetterAnimationComplete,
}: SplitTextProps) {
  const ref = useRef<HTMLElement | null>(null);
  const fromKey = JSON.stringify(from);
  const toKey = JSON.stringify(to);

  useEffect(() => {
    const el = ref.current;
    if (!el || !text) return;

    const targets = Array.from(el.querySelectorAll<HTMLElement>('.split-char'));
    if (targets.length === 0) return;

    targets.forEach((target) => {
      target.style.willChange = 'transform, opacity';
    });

    const tween = gsap.fromTo(
      targets,
      { ...from },
      {
        ...to,
        duration,
        ease,
        stagger: delay / 1000,
        force3D: true,
        clearProps: 'willChange,transform,opacity',
        onComplete: () => onLetterAnimationComplete?.(),
      },
    );

    return () => {
      tween.kill();
      targets.forEach((target) => {
        target.style.willChange = '';
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, delay, duration, ease, splitType, fromKey, toKey, textAlign, onLetterAnimationComplete]);

  // The spans come only from `text`, so the server and the first client render give the same markup.
  const charStyle: CSSProperties = { display: 'inline-block', ...(splitType === 'words' ? {} : { whiteSpace: 'pre' }) };
  const Tag = tag as ElementType;
  return (
    <Tag ref={ref} className={`split-parent ${className}`} style={{ overflow: 'hidden', display: 'block' }}>
      <span style={{ display: 'inline-block', whiteSpace: 'pre-wrap', textAlign }}>
        {splitType === 'words'
          ? text.split(' ').map((word, wordIndex) => (
              <span
                key={wordIndex}
                className="split-word"
                style={{ display: 'inline-block', whiteSpace: 'nowrap', marginRight: '0.35em' }}
              >
                {Array.from(word).map((ch, index) => (
                  <span key={index} className="split-char" style={charStyle}>
                    {ch}
                  </span>
                ))}
              </span>
            ))
          : Array.from(text).map((ch, index) => (
              <span key={index} className="split-char" style={charStyle}>
                {ch}
              </span>
            ))}
      </span>
    </Tag>
  );
}
