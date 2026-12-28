import { useRef } from 'react';
import { typography } from '../../config/typography';
import { useLanguage, useMotion } from '../../hooks';
import { gsap } from '../../lib/gsap';
import { cn } from '../../utils/helpers';
import { ScrollRevealText } from '../atoms';

const PHOTO_WIDTHS = [480, 800, 1200];
const PHOTO_SRCSET = PHOTO_WIDTHS.map((w) => `/norman_sf-${w}w.webp ${w}w`).join(', ');
const BIO_KEYS = ['study', 'work', 'goals'] as const;

// Act 02: Asymmetric editorial spread. Sticky portrait opens with a scrubbed clip-path mask and lens zoom
// while the tightened manifesto illuminates word by word on both desktop and mobile.
export function About() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);

  useMotion(sectionRef, ({ noReducedMotion }) => {
    const section = sectionRef.current;
    if (!noReducedMotion || !section) return;

    const frame = section.querySelector<HTMLElement>('[data-about-frame]');
    const img = section.querySelector<HTMLElement>('[data-about-img]');
    const facts = gsap.utils.toArray<HTMLElement>('[data-about-fact]', section);

    if (frame && img) {
      gsap.fromTo(
        frame,
        { clipPath: 'inset(14% 8% 14% 8%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            end: 'top 18%',
            scrub: 0.55,
          },
        },
      );

      gsap.fromTo(
        img,
        { scale: 1.24 },
        {
          scale: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            end: 'bottom 45%',
            scrub: 0.55,
          },
        },
      );
    }

    if (facts.length > 0) {
      gsap.fromTo(
        facts,
        { y: 20, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: facts[0],
            start: 'top 90%',
            end: 'top 58%',
            scrub: 0.4,
          },
        },
      );
    }
  });

  const facts = [
    { label: t('about.facts.educationLabel'), value: t('about.facts.educationValue') },
    { label: t('about.facts.thesisLabel'), value: t('about.facts.thesisValue') },
    { label: t('about.facts.credentialsLabel'), value: t('about.facts.credentialsValue') },
  ];

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-title"
      className="relative px-4 py-24 sm:px-6 lg:px-10 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-12 flex items-center justify-between border-b border-line/70 pb-3 lg:mb-16">
          <span className={cn(typography.monoLabel, 'text-fg-muted')}>
            <span className="tabular-nums text-primary-400">02</span> / {t('about.title')}
          </span>
          <span className={cn(typography.monoLabel, 'hidden text-fg-subtle sm:inline')}>
            UAM · TRACORE
          </span>
        </div>

        <div className="grid gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:items-start lg:gap-16 xl:gap-24">
          <figure className="mx-auto w-full max-w-md lg:sticky lg:top-28 lg:mx-0 lg:max-w-none">
            <div
              data-about-frame
              className="aspect-[4/5] w-full overflow-hidden border border-line-strong bg-surface/60"
            >
              <img
                data-about-img
                src="/norman_sf-800w.webp"
                srcSet={PHOTO_SRCSET}
                sizes="(min-width: 1024px) 34vw, 92vw"
                width={800}
                height={1000}
                loading="lazy"
                decoding="async"
                alt={t('about.photoAlt')}
                className="h-full w-full object-cover object-top will-change-transform"
              />
            </div>
            <figcaption
              className={cn(
                typography.monoLabel,
                'mt-3 flex items-center justify-between text-fg-subtle',
              )}
            >
              <span>Norman Martínez</span>
              <span className="text-primary-400">{t('about.facts.thesisValue')}</span>
            </figcaption>
          </figure>

          <div className="flex flex-col gap-10 lg:pt-2">
            <h2 id="about-title" className={cn(typography.displaySection, 'text-fg')}>
              {t('about.title')}
            </h2>

            <div className="flex max-w-[38ch] flex-col gap-8 lg:max-w-[36ch]">
              {BIO_KEYS.map((key) => (
                <ScrollRevealText
                  key={key}
                  text={t(`about.bio.${key}`)}
                  dimOpacity={0.16}
                  start="top 88%"
                  end="bottom 54%"
                  className="font-display text-[clamp(1.25rem,2.35vw,1.95rem)] font-medium leading-[1.32] tracking-[-0.02em] text-fg"
                />
              ))}
            </div>

            <dl className="mt-4 grid gap-6 border-t border-line pt-8 sm:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.label} data-about-fact className="flex flex-col gap-1.5">
                  <dt className={cn(typography.monoLabel, 'text-fg-subtle')}>{fact.label}</dt>
                  <dd className="font-display text-lg font-medium tracking-[-0.02em] text-fg">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
