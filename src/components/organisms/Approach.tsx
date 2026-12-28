import { useRef } from 'react';
import { typography } from '../../config/typography';
import { getServices } from '../../data/services';
import { useLanguage, useMotion } from '../../hooks';
import { useVelocityMomentum } from '../../hooks/useVelocityMomentum';
import { gsap } from '../../lib/gsap';
import { cn } from '../../utils/helpers';
import { ScrollRevealText } from '../atoms';

const PROCESS_KEYS = ['discovery', 'strategy', 'build', 'optimize'] as const;
const pad = (value: number) => String(value).padStart(2, '0');

// Act 04: 100% dark editorial layout (ZERO cards) with bold kinetic row sweeps,
// cobalt beam process line, and velocity momentum on foreground blocks.
export function Approach() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const services = getServices(t);

  useVelocityMomentum(sectionRef);

  useMotion(sectionRef, ({ noReducedMotion, desktop }) => {
    const section = sectionRef.current;
    if (!noReducedMotion || !section) return;

    const heading = section.querySelector<HTMLElement>('[data-approach-heading]');
    const subtitleWrap = section.querySelector<HTMLElement>('[data-approach-subtitle]');

    if (heading) {
      gsap.fromTo(
        heading,
        { x: -52, scale: 0.92, opacity: 0.15 },
        {
          x: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 90%',
            end: 'top 46%',
            scrub: 0.45,
          },
        },
      );
    }

    if (subtitleWrap) {
      gsap.fromTo(
        subtitleWrap,
        { x: 44, opacity: 0.15 },
        {
          x: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 90%',
            end: 'top 48%',
            scrub: 0.45,
          },
        },
      );
    }

    const rows = gsap.utils.toArray<HTMLElement>('[data-service-row]', section);
    rows.forEach((row) => {
      const line = row.querySelector<HTMLElement>('[data-row-line]');
      const index = row.querySelector<HTMLElement>('[data-row-index]');
      const title = row.querySelector<HTMLElement>('[data-row-title]');
      const desc = row.querySelector<HTMLElement>('[data-row-desc]');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: row,
          start: 'top 90%',
          end: 'top 48%',
          scrub: 0.45,
        },
      });

      if (line) tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0);
      if (index) tl.fromTo(index, { x: -28, scale: 0.65, opacity: 0.1 }, { x: 0, scale: 1, opacity: 1, ease: 'none' }, 0);
      if (title) tl.fromTo(title, { x: -64, skewX: -4, opacity: 0.18 }, { x: 0, skewX: 0, opacity: 1, ease: 'none' }, 0);
      if (desc) tl.fromTo(desc, { x: 48, y: 24, opacity: 0.1 }, { x: 0, y: 0, opacity: 1, ease: 'none' }, 0.12);
    });

    const processWrap = section.querySelector<HTMLElement>('[data-process-wrap]');
    const processLine = section.querySelector<HTMLElement>('[data-process-line]');
    const steps = gsap.utils.toArray<HTMLElement>('[data-process-step]', section);

    if (processWrap && processLine) {
      if (desktop) {
        gsap.fromTo(
          processLine,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: processWrap,
              start: 'top 86%',
              end: 'bottom 68%',
              scrub: 0.45,
            },
          },
        );
      } else {
        gsap.fromTo(
          processLine,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: processWrap,
              start: 'top 86%',
              end: 'bottom 70%',
              scrub: 0.45,
            },
          },
        );
      }
    }

    if (steps.length > 0) {
      gsap.fromTo(
        steps,
        { y: 54, scale: 0.88, opacity: 0.12 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          stagger: 0.14,
          ease: 'none',
          scrollTrigger: {
            trigger: processWrap ?? steps[0],
            start: 'top 88%',
            end: 'bottom 72%',
            scrub: 0.45,
          },
        },
      );
    }
  });

  return (
    <section
      ref={sectionRef}
      id="approach"
      aria-labelledby="approach-title"
      className="relative overflow-x-clip px-4 py-24 sm:px-6 lg:px-10 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-12 flex items-center justify-between border-b border-line/70 pb-3 lg:mb-16">
          <span className={cn(typography.monoLabel, 'text-fg-muted')}>
            <span className="tabular-nums text-primary-400">04</span> / {t('services.heading')}
          </span>
          <span className={cn(typography.monoLabel, 'hidden text-fg-subtle sm:inline')}>
            {t('services.title')} · {t('process.title')}
          </span>
        </div>

        <div className="mb-16 grid gap-6 lg:mb-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div data-kinetic-block className="will-change-transform">
            <h2
              id="approach-title"
              data-approach-heading
              className={cn(typography.displaySection, 'text-fg will-change-transform')}
            >
              {t('services.heading')}
            </h2>
          </div>
          <div data-approach-subtitle className="will-change-transform lg:justify-self-end">
            <ScrollRevealText
              text={t('services.subtitle')}
              dimOpacity={0.22}
              start="top 88%"
              end="top 58%"
              className={cn(typography.bodyLarge, 'max-w-md text-fg-muted')}
            />
          </div>
        </div>

        {/* Services: 3 monumental full-width hairline rows (zero cards) */}
        <div aria-labelledby="approach-services-label" className="border-b border-line">
          <h3 id="approach-services-label" className="sr-only">
            {t('services.title')}
          </h3>
          {services.map((service, index) => (
            <article
              key={service.id}
              data-service-row
              data-kinetic-block
              className="group relative grid gap-5 border-t border-line py-9 will-change-transform sm:py-12 lg:grid-cols-[5rem_1.15fr_1fr] lg:items-baseline lg:gap-8 lg:py-14"
            >
              <div
                data-row-line
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 -top-px h-[2px] origin-left bg-gradient-to-r from-primary-500 via-primary-400 to-transparent will-change-transform"
              />
              <span
                data-row-index
                className={cn(typography.monoLabel, 'inline-block tabular-nums text-primary-400 will-change-transform')}
              >
                {pad(index + 1)}
              </span>
              <h4
                data-row-title
                className={cn(
                  typography.editorialRow,
                  'text-fg will-change-transform transition-colors duration-fast ease-out pointer-fine:group-hover:text-primary-300',
                )}
              >
                {service.title}
              </h4>
              <p
                data-row-desc
                className={cn(typography.body, 'max-w-prose text-fg-muted will-change-transform')}
              >
                {service.description}
              </p>
            </article>
          ))}
        </div>

        {/* Process 01-04: horizontal scroll-drawn cobalt line on desktop, vertical on mobile */}
        <div className="mt-24 lg:mt-32">
          <div className="mb-10 flex items-center justify-between lg:mb-12">
            <h3 className={cn(typography.monoLabel, 'text-fg-muted')}>
              {t('process.title')}
            </h3>
            <span className={cn(typography.monoLabel, 'tabular-nums text-fg-subtle')}>
              01 — 04
            </span>
          </div>

          <div
            data-process-wrap
            className="relative pl-6 lg:pl-0 lg:pt-10"
          >
            {/* Base track line */}
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-0 top-0 w-px bg-line lg:bottom-auto lg:right-0 lg:h-px lg:w-full"
            />
            {/* Live cobalt line scrubbed by scroll */}
            <div
              data-process-line
              aria-hidden="true"
              className="absolute bottom-0 left-0 top-0 w-[2px] origin-top bg-gradient-to-b from-primary-400 to-primary-600 will-change-transform lg:bottom-auto lg:right-0 lg:h-[2px] lg:w-full lg:origin-left lg:bg-gradient-to-r"
            />

            <ol className="grid gap-10 lg:grid-cols-4 lg:gap-8">
              {PROCESS_KEYS.map((key, index) => (
                <li
                  key={key}
                  data-process-step
                  className="flex flex-col gap-3 will-change-transform"
                >
                  <span className="font-display text-4xl font-semibold tabular-nums leading-none tracking-[-0.04em] text-primary-400 lg:text-5xl">
                    {pad(index + 1)}
                  </span>
                  <h4 className="font-display text-xl font-semibold tracking-[-0.02em] text-fg">
                    {t(`process.steps.${key}.title`)}
                  </h4>
                  <p className={cn(typography.bodySmall, 'max-w-[28ch] text-fg-muted')}>
                    {t(`process.steps.${key}.description`)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
