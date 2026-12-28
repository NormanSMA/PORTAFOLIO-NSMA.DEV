import { useRef } from 'react';
import { typography } from '../../config/typography';
import { useLanguage, useMotion } from '../../hooks';
import { useVelocityMomentum } from '../../hooks/useVelocityMomentum';
import { gsap } from '../../lib/gsap';
import { cn } from '../../utils/helpers';
import { ScrollRevealText } from '../atoms';

const PHOTO_WIDTHS = [480, 800, 1200];
const PHOTO_SRCSET = PHOTO_WIDTHS.map((w) => `/norman_sf-${w}w.webp ${w}w`).join(', ');
const BIO_KEYS = ['study', 'work', 'goals'] as const;

// Act 02: Asymmetric editorial spread with curtain mask reveal, continuous lens parallax,
// staggered bio drift, word-by-word illumination, and foreground scroll velocity momentum.
export function About() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);

  useVelocityMomentum(sectionRef);

  useMotion(sectionRef, ({ noReducedMotion }) => {
    const section = sectionRef.current;
    if (!noReducedMotion || !section) return;

    const heading = section.querySelector<HTMLElement>('[data-about-heading]');
    const frame = section.querySelector<HTMLElement>('[data-about-frame]');
    const img = section.querySelector<HTMLElement>('[data-about-img]');
    const paras = gsap.utils.toArray<HTMLElement>('[data-about-para]', section);
    const factsLine = section.querySelector<HTMLElement>('[data-about-facts-line]');
    const facts = gsap.utils.toArray<HTMLElement>('[data-about-fact]', section);

    if (heading) {
      gsap.fromTo(
        heading,
        { y: 64, x: -24, scale: 0.92, opacity: 0.15 },
        {
          y: 0,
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

    if (frame && img) {
      gsap.fromTo(
        frame,
        { clipPath: 'inset(26% 14% 26% 14%)', scale: 0.88, rotate: -2 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          rotate: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 88%',
            end: 'top 22%',
            scrub: 0.5,
          },
        },
      );

      gsap.fromTo(
        img,
        { scale: 1.38, yPercent: -8 },
        {
          scale: 1.02,
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 90%',
            end: 'bottom 20%',
            scrub: 0.5,
          },
        },
      );
    }

    paras.forEach((para) => {
      gsap.fromTo(
        para,
        { y: 44 },
        {
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: para,
            start: 'top 92%',
            end: 'top 52%',
            scrub: 0.45,
          },
        },
      );
    });

    if (factsLine) {
      gsap.fromTo(
        factsLine,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: factsLine,
            start: 'top 92%',
            end: 'top 62%',
            scrub: 0.45,
          },
        },
      );
    }

    if (facts.length > 0) {
      gsap.fromTo(
        facts,
        { y: 48, opacity: 0.1 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.12,
          ease: 'none',
          scrollTrigger: {
            trigger: facts[0],
            start: 'top 92%',
            end: 'top 58%',
            scrub: 0.45,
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
      className="relative overflow-x-clip px-4 py-24 sm:px-6 lg:px-10 lg:py-36"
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
            <div data-kinetic-block className="will-change-transform">
              <div
                data-about-frame
                className="aspect-[4/5] w-full overflow-hidden border border-line-strong bg-surface/60 will-change-transform"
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
            <div data-kinetic-block className="will-change-transform">
              <h2
                id="about-title"
                data-about-heading
                className={cn(typography.displaySection, 'text-fg will-change-transform')}
              >
                {t('about.title')}
              </h2>
            </div>

            <div className="flex max-w-[38ch] flex-col gap-8 lg:max-w-[36ch]">
              {BIO_KEYS.map((key) => (
                <div key={key} data-about-para className="will-change-transform">
                  <div data-kinetic-block className="will-change-transform">
                    <ScrollRevealText
                      text={t(`about.bio.${key}`)}
                      dimOpacity={0.16}
                      start="top 88%"
                      end="bottom 54%"
                      className="font-display text-[clamp(1.25rem,2.35vw,1.95rem)] font-medium leading-[1.32] tracking-[-0.02em] text-fg"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="relative mt-4 pt-8">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px bg-line"
              />
              <div
                data-about-facts-line
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-primary-500 via-primary-400 to-transparent will-change-transform"
              />
              <dl className="grid gap-6 sm:grid-cols-3">
                {facts.map((fact) => (
                  <div
                    key={fact.label}
                    data-about-fact
                    className="flex flex-col gap-1.5 will-change-transform"
                  >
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
      </div>
    </section>
  );
}
