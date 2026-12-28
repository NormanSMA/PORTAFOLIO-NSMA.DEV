import { useRef, type MouseEvent } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { typography } from '../../config/typography';
import { useLanguage, useMotion } from '../../hooks';
import { gsap } from '../../lib/gsap';
import { scrollToSection } from '../../lib/scroll';
import { cn } from '../../utils/helpers';

// Act 01: Monumental poster typography framing the live 3D sculpture.
// Scrolling splits NORMAN left and MARTINEZ right with subtle skew while the 3D camera zooms through the core.
export function Hero() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);

  useMotion(sectionRef, ({ noReducedMotion, desktop }) => {
    const section = sectionRef.current;
    if (!noReducedMotion || !section) return;

    const lineFirst = section.querySelector<HTMLElement>('[data-hero-line="first"]');
    const lineSecond = section.querySelector<HTMLElement>('[data-hero-line="second"]');
    const meta = section.querySelector<HTMLElement>('[data-hero-meta]');
    const topStrip = section.querySelector<HTMLElement>('[data-hero-top]');

    if (!lineFirst || !lineSecond) return;

    if (desktop) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=90%',
          pin: true,
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      });

      tl.to(lineFirst, { xPercent: -24, skewX: -4, opacity: 0.14, ease: 'none' }, 0)
        .to(lineSecond, { xPercent: 24, skewX: 4, opacity: 0.14, ease: 'none' }, 0);

      if (meta) tl.to(meta, { y: 28, opacity: 0, ease: 'none' }, 0);
      if (topStrip) tl.to(topStrip, { y: -18, opacity: 0, ease: 'none' }, 0);
    } else {
      // Mobile: smooth unpinned split so the thumb never gets trapped.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.4,
          },
        })
        .to(lineFirst, { xPercent: -15, skewX: -2, opacity: 0.35, ease: 'none' }, 0)
        .to(lineSecond, { xPercent: 15, skewX: 2, opacity: 0.35, ease: 'none' }, 0);
    }
  });

  const handleProjectsClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToSection('projects');
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-label="Norman Martínez"
      data-cursor="scroll"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip px-4 pb-8 pt-20 sm:px-6 lg:px-10 lg:pb-10 lg:pt-24"
    >
      <div
        data-hero-top
        className="mx-auto flex w-full max-w-[1600px] items-center justify-between border-b border-line/70 pb-3"
      >
        <span className={cn(typography.monoLabel, 'text-fg-muted')}>
          <span className="tabular-nums text-primary-400">01</span> / 06
        </span>
        <span className={cn(typography.monoLabel, 'hidden text-fg-muted sm:inline')}>
          nsma.dev
        </span>
        <span className={cn(typography.monoLabel, 'text-fg-muted')}>
          {t('hero.location')}
        </span>
      </div>

      {/* Poster typography stays opacity: 1 at first paint for instant LCP. */}
      <div className="mx-auto my-auto flex w-full max-w-[1600px] flex-col justify-center py-8 lg:py-4">
        <h1 className="flex flex-col gap-3 sm:gap-5 lg:gap-6">
          <span
            data-hero-line="first"
            className={cn(
              typography.poster,
              'block self-start text-fg will-change-transform',
            )}
          >
            Norman
          </span>{' '}
          <span
            aria-hidden="true"
            className="mx-auto block h-16 w-px bg-gradient-to-b from-transparent via-primary-400/50 to-transparent sm:h-20 lg:h-28"
          />
          <span
            data-hero-line="second"
            className={cn(
              typography.poster,
              'block self-end text-right text-fg will-change-transform',
            )}
          >
            Martínez
          </span>
        </h1>
      </div>

      <div
        data-hero-meta
        className="mx-auto grid w-full max-w-[1600px] gap-6 border-t border-line/70 pt-5 md:grid-cols-[1.2fr_1fr_auto] md:items-end"
      >
        <div className="flex flex-col gap-1.5">
          <p className={cn(typography.h5, 'text-fg')}>{t('hero.role')}</p>
          <p className={cn(typography.bodySmall, 'text-fg-muted')}>{t('hero.focus')}</p>
        </div>

        <p className={cn(typography.monoLabel, 'text-primary-300 md:justify-self-center')}>
          {t('hero.availability')}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 md:justify-end">
          <a
            href="#projects"
            data-cursor="explore"
            onClick={handleProjectsClick}
            className={cn(
              typography.monoLabel,
              'group inline-flex min-h-target items-center gap-2.5 border border-primary-500 bg-primary-600/90 px-5 text-fg transition-colors duration-fast ease-out pointer-fine:hover:bg-primary-500',
            )}
          >
            <span>{t('hero.cta.projects')}</span>
            <ArrowRight
              size={14}
              aria-hidden="true"
              className="transition-transform duration-fast ease-out group-hover:translate-x-1"
            />
          </a>
          <span
            aria-hidden="true"
            className={cn(
              typography.monoLabel,
              'hidden items-center gap-1.5 text-fg-muted xl:inline-flex',
            )}
          >
            <span>{t('hero.scrollCue')}</span>
            <ArrowDown size={13} className="motion-safe:animate-bounce text-primary-400" />
          </span>
        </div>
      </div>
    </section>
  );
}
