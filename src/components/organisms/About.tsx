import { useRef } from 'react';
import { useLanguage, useMotion } from '../../hooks';
import { typography } from '../../config/typography';
import { gsap } from '../../lib/gsap';
import { scrubFocus } from '../../lib/reveal';
import { cn } from '../../utils/helpers';
import { Container, ScrollRevealText } from '../atoms';
import { AboutPhoto } from './about/AboutPhoto';

export function About() {
  const { t } = useLanguage();
  const scope = useRef<HTMLElement>(null);

  // Reduced motion returns before touching anything, so the content is never hidden.
  useMotion(scope, ({ noReducedMotion }) => {
    const section = scope.current;
    if (!noReducedMotion || !section) return;

    const heading = section.querySelector<HTMLElement>('#about-heading');
    const frame = section.querySelector<HTMLElement>('[data-about-frame]');
    const img = section.querySelector<HTMLElement>('[data-about-img]');

    scrubFocus(heading, { blur: 6, scale: 0.94, y: 20, opacity: 0.2, start: 'top 92%', end: 'top 62%' });
    scrubFocus(frame, { blur: 0, scale: 0.9, y: 32, opacity: 0.3, start: 'top 92%', end: 'top 52%' });
    if (frame && img) {
      gsap.fromTo(
        img,
        { scale: 1.38, filter: 'blur(7px)' },
        {
          scale: 1.25,
          filter: 'blur(0px)',
          ease: 'none',
          scrollTrigger: { trigger: frame, start: 'top 92%', end: 'top 48%', scrub: 0.45 },
        },
      );
    }
  });

  return (
    <section id="about" ref={scope} aria-labelledby="about-heading" className="py-section">
      <Container>
        <h2 id="about-heading" data-reveal className={cn(typography.h2, 'text-center text-fg lg:text-left')}>
          {t('about.title')}
        </h2>

        <div className="mt-10 grid items-center gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-x-16">
          <div data-reveal data-about-frame className="mx-auto max-w-72 md:max-w-sm lg:col-span-5 lg:mx-0 lg:max-w-none">
            <AboutPhoto alt={t('about.photoAlt')} />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-7">
            <ScrollRevealText
              text={t('about.bio.study')}
              dimOpacity={0.18}
              className={cn(typography.bodyLarge, 'max-w-prose text-fg')}
            />
            <ScrollRevealText
              text={t('about.bio.work')}
              dimOpacity={0.18}
              className={cn(typography.bodyLarge, 'max-w-prose text-fg')}
            />
            <ScrollRevealText
              text={t('about.bio.goals')}
              dimOpacity={0.18}
              className={cn(typography.bodyLarge, 'max-w-prose text-fg')}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
