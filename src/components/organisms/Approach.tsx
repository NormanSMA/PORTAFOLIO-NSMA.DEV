import { useRef } from 'react';
import { typography } from '../../config/typography';
import { useLanguage, useMotion } from '../../hooks';
import { gsap } from '../../lib/gsap';
import { scrubFocus } from '../../lib/reveal';
import { cn } from '../../utils/helpers';
import { Container } from '../atoms/Container';
import { ScrollRevealText } from '../atoms/ScrollRevealText';
import { ProcessStrip } from './approach/ProcessStrip';
import { progressProcess } from './approach/progressProcess';
import { ServiceList } from './approach/ServiceList';
import { stackServices } from './approach/stackServices';

const blockLabel = cn(typography.eyebrow, 'mb-4 text-fg-muted');

export function Approach() {
  const { t, language } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);

  // Heading scrubs on every viewport. On desktop cards and process steps scrub in with zoom/blur focus;
  // below lg the cards keep their sticky pile and the process strip runs its scrubbed progress rail.
  // The language is a dependency because the copy changes the card heights the pile measures.
  useMotion(
    sectionRef,
    ({ noReducedMotion, mobile }) => {
      const section = sectionRef.current;
      if (!noReducedMotion || !section) return;

      const heading = section.querySelector<HTMLElement>('#approach-heading');
      const list = section.querySelector<HTMLElement>('[data-stack]');
      const process = section.querySelector<HTMLElement>('[data-process]');

      scrubFocus(heading, { blur: 6, scale: 0.94, y: 22, opacity: 0.2, start: 'top 92%', end: 'top 62%' });

      if (!mobile) {
        const serviceCards = list ? gsap.utils.toArray<HTMLElement>('[data-stack-item]', list) : [];
        const processSteps = process ? gsap.utils.toArray<HTMLElement>('[data-process-step]', process) : [];
        if (list) {
          scrubFocus(serviceCards, {
            trigger: list,
            blur: 5,
            scale: 0.91,
            y: 32,
            opacity: 0.2,
            stagger: 0.14,
            start: 'top 90%',
            end: 'top 50%',
          });
        }
        if (process) {
          scrubFocus(processSteps, {
            trigger: process,
            blur: 4,
            scale: 0.94,
            y: 24,
            opacity: 0.2,
            stagger: 0.14,
            start: 'top 92%',
            end: 'top 54%',
          });
        }
        return;
      }

      const cleanupStack = list ? stackServices(list) : undefined;
      const cleanupProcess = process ? progressProcess(process) : undefined;
      return () => {
        cleanupStack?.();
        cleanupProcess?.();
      };
    },
    [language],
  );

  return (
    <section id="approach" ref={sectionRef} aria-labelledby="approach-heading" className="py-section">
      <Container>
        <div data-reveal-group="all" className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
          <h2 id="approach-heading" data-reveal className={cn(typography.h2, 'text-fg')}>
            {t('services.heading')}
          </h2>
          <ScrollRevealText
            text={t('services.subtitle')}
            dimOpacity={0.18}
            className={cn(typography.bodyLarge, 'mt-4 text-fg')}
          />
        </div>

        <div className="mt-12">
          <h3 id="approach-services-label" className={blockLabel}>
            {t('services.title')}
          </h3>
          <ServiceList labelId="approach-services-label" />
        </div>

        <div className="mt-16">
          <h3 id="approach-process-label" className={blockLabel}>
            {t('process.title')}
          </h3>
          <ProcessStrip labelId="approach-process-label" />
        </div>
      </Container>
    </section>
  );
}
