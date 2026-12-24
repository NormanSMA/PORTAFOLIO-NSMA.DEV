import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { motion, REDUCED_MOTION_QUERY } from '../../config/motion';
import { typography } from '../../config/typography';
import { useLanguage, useMediaQuery, useMotion } from '../../hooks';
import { gsap } from '../../lib/gsap';
import { scrollToSection } from '../../lib/scroll';
import { cn } from '../../utils/helpers';
import { Container } from '../atoms';
import SplitText from '../atoms/SplitText';
import { DesignCanvas } from './hero/DesignCanvas';

const NAME = 'Norman Martínez';

// A slow, calm entrance. The name and the role lines are never delayed: they are what the page is for and the LCP.
// Opacity and a small rise only, so no layout moves and the button can take focus while it is still appearing.
const NAME_SECONDS = 1.8;
const REVEAL_RISE = 12;
const REVEAL_EASE = 'power2.out';
const REVEAL = {
  availability: { at: 1, seconds: 1.8 },
  cta: { at: 1.8, seconds: 1.8 },
} as const;

// The letters start hidden inside SplitText's own effect; with motion on, the heading stays invisible until that effect
// has run, so the final text never flashes before the reveal. Child effects run before this one.
function HeroTitle() {
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  if (reducedMotion) {
    return (
      <h1 id="home-heading" className={cn(typography.display, 'text-fg')}>
        {NAME}
      </h1>
    );
  }

  // SplitText turns every letter into its own span, so the label keeps screen readers on the whole name.
  return (
    <h1 id="home-heading" aria-label={NAME} className={cn(typography.display, 'text-fg', !ready && 'js-motion:invisible')}>
      <span aria-hidden="true" className="block">
        <SplitText
          tag="span"
          text={NAME}
          splitType="words"
          delay={motion.stagger.tight * 1000}
          duration={NAME_SECONDS}
          ease={motion.ease.expo.gsap}
          from={{ opacity: 0, y: motion.offset.hero }}
          to={{ opacity: 1, y: 0 }}
          textAlign="left"
          animateOn="mount"
        />
      </span>
    </h1>
  );
}

export function Hero() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // The availability line and the button follow the name, one after the other. The role lines are the largest
  // block that is not split into letters, so they are the LCP element: they stay out of the reveal and paint with the page.
  useMotion(sectionRef, ({ noReducedMotion }) => {
    if (!noReducedMotion) return;
    const section = sectionRef.current;
    const stage = section?.querySelector<HTMLElement>('[data-hero-stage]');
    (Object.keys(REVEAL) as (keyof typeof REVEAL)[]).forEach((key) => {
      gsap.fromTo(
        `[data-hero-reveal="${key}"]`,
        { y: REVEAL_RISE, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          delay: REVEAL[key].at,
          duration: REVEAL[key].seconds,
          ease: REVEAL_EASE,
        },
      );
    });
    if (section && stage) {
      gsap.to(stage, {
        scale: 0.95,
        y: -24,
        opacity: 0.3,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.4 },
      });
    }
  });

  const handleProjectsClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToSection('projects');
  };

  return (
    // The text column is 30rem; from lg the design canvas takes the rest of the row, and below lg it sits under the text.
    <section
      ref={sectionRef}
      id="home"
      aria-labelledby="home-heading"
      className="relative isolate flex min-h-svh items-center overflow-hidden bg-ink pb-16 pt-24 lg:py-20"
    >
      <Container className="relative">
        <div
          data-hero-stage
          className="grid items-center gap-12 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:gap-16"
        >
          <div ref={contentRef} className="max-w-[30rem]">
            <HeroTitle />
            <p className="mt-6">
              <span className={cn(typography.h4, 'block text-fg')}>{t('hero.role')}</span>
              <span className={cn(typography.bodyLarge, 'mt-1 block text-fg-muted')}>{t('hero.focus')}</span>
            </p>
            <p
              data-hero-reveal="availability"
              className={cn(typography.body, 'mt-6 font-medium text-fg js-motion:opacity-0')}
            >
              {t('hero.availability')}
            </p>
            <a
              data-hero-reveal="cta"
              href="#projects"
              onClick={handleProjectsClick}
              className="mt-10 inline-flex js-motion:opacity-0 min-h-target items-center justify-center rounded-control bg-fg px-8 font-body font-semibold text-ink motion-safe:transition-colors motion-safe:duration-fast motion-safe:ease-out pointer-fine:hover:bg-fg/85"
            >
              {t('hero.cta.projects')}
            </a>
          </div>
          <DesignCanvas />
        </div>
      </Container>
    </section>
  );
}
