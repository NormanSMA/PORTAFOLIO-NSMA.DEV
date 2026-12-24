import { useRef } from 'react';
import { useLanguage, useMotion } from '../../hooks';
import { Container } from '../atoms';
import { motion } from '../../config/motion';
import { typography } from '../../config/typography';
import { gsap } from '../../lib/gsap';
import { revealBatch } from '../../lib/reveal';
import { cn } from '../../utils/helpers';
import { SideBlocks } from './experience/SideBlocks';
import { TechStack } from './stack/TechStack';

const CARD_SCALE_FROM = 0.96;

export function Experience() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);

  // Reduced motion returns before touching anything, so the content is never hidden.
  // Each card has its own trigger: on a phone the cards are far apart, and the batch staggers the ones that enter together.
  useMotion(sectionRef, ({ noReducedMotion }) => {
    const section = sectionRef.current;
    if (!noReducedMotion || !section) return;

    const items = gsap.utils.toArray<HTMLElement>('[data-reveal]', section);
    revealBatch(items, {
      scale: (_index: number, item: HTMLElement) => (item.dataset.reveal === 'card' ? CARD_SCALE_FROM : 1),
      stagger: motion.stagger.loose,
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
