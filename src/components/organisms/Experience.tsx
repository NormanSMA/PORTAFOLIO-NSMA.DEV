import { useRef } from 'react';
import { useLanguage, useMotion } from '../../hooks';
import { Container } from '../atoms';
import { typography } from '../../config/typography';
import { gsap } from '../../lib/gsap';
import { scrubFocus } from '../../lib/reveal';
import { cn } from '../../utils/helpers';
import { SideBlocks } from './experience/SideBlocks';
import { TechStack } from './stack/TechStack';

export function Experience() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);

  // Reduced motion returns before touching anything, so the content is never hidden.
  useMotion(sectionRef, ({ noReducedMotion }) => {
    const section = sectionRef.current;
    if (!noReducedMotion || !section) return;

    const heading = section.querySelector<HTMLElement>('#experience-heading');
    const cards = gsap.utils.toArray<HTMLElement>('[data-reveal="card"]', section);

    scrubFocus(heading, { blur: 6, scale: 0.94, y: 22, opacity: 0.2, start: 'top 92%', end: 'top 62%' });
    cards.forEach((card) => {
      scrubFocus(card, { blur: 5, scale: 0.92, y: 28, opacity: 0.22, start: 'top 92%', end: 'top 56%' });
    });
  });

  return (
    <section ref={sectionRef} id="experience" aria-labelledby="experience-heading" className="py-section">
      <Container>
        <h2
          id="experience-heading"
          data-reveal="heading"
          className={cn(typography.h2, 'text-center text-fg lg:text-left')}
        >
          {t('experience.title')}
        </h2>
        {/* Below lg the sphere comes first and the three blocks follow in one column; from lg the blocks sit beside it. */}
        <div className="mt-10 grid gap-6 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <TechStack />
          <SideBlocks />
        </div>
      </Container>
    </section>
  );
}
