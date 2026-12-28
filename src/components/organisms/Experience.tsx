import { useEffect, useMemo, useRef } from 'react';
import { REDUCED_MOTION_QUERY } from '../../config/motion';
import { typography } from '../../config/typography';
import { skillGroups, type Skill } from '../../data/skills';
import { techIcons } from '../../data/techIcons';
import { useLanguage, useMotion } from '../../hooks';
import { useVelocityMomentum } from '../../hooks/useVelocityMomentum';
import { gsap } from '../../lib/gsap';
import { getScrollMetrics } from '../../lib/scrollMetrics';
import { observeVisibility } from '../../lib/visibility';
import { cn } from '../../utils/helpers';

function SkillGlyph({ tech }: Pick<Skill, 'tech'>) {
  const icon = techIcons[tech];
  if (icon.component) {
    const Component = icon.component;
    return (
      <Component
        aria-hidden="true"
        className={cn('h-5 w-5 shrink-0', icon.className)}
        style={{ color: icon.color }}
      />
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill={icon.color}
    >
      <path d={icon.path} />
    </svg>
  );
}

function MarqueeItem({ skill }: { skill: Skill }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-3 px-6 py-2 sm:px-8">
      <SkillGlyph tech={skill.tech} />
      <span className="whitespace-nowrap font-display text-[clamp(1.25rem,2.6vw,2.15rem)] font-medium tracking-[-0.03em] text-fg/90">
        {skill.name}
      </span>
      {skill.detail && (
        <span className={cn(typography.monoLabel, 'whitespace-nowrap text-primary-400')}>
          {skill.detail}
        </span>
      )}
      <span aria-hidden="true" className="ml-3 h-1 w-1 rounded-pill bg-primary-500/70" />
    </span>
  );
}

// Act 05: High-energy opposing kinetic skill marquees (velocity boost + skew + opposing vertical parallax)
// and staggered hairline editorial split for Education, Certifications, and Languages.
export function Experience() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const rowARef = useRef<HTMLDivElement>(null);
  const rowBRef = useRef<HTMLDivElement>(null);

  useVelocityMomentum(sectionRef);

  const allSkills = useMemo(() => skillGroups.flatMap((group) => group.skills), []);
  const rowA = useMemo(() => allSkills.filter((_, idx) => idx % 2 === 0), [allSkills]);
  const rowB = useMemo(() => allSkills.filter((_, idx) => idx % 2 === 1), [allSkills]);

  useEffect(() => {
    const marquee = marqueeRef.current;
    const rowAEl = rowARef.current;
    const rowBEl = rowBRef.current;
    if (!marquee || !rowAEl || !rowBEl) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    let visible = false;
    let rafId = 0;
    let lastTime = performance.now();
    let offsetA = 0;
    let offsetB = -50;
    let skew = 0;

    const tick = (now: number) => {
      if (!visible) {
        rafId = 0;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const { velocity, direction } = getScrollMetrics();
      const boost = Math.abs(velocity) * 24;
      const speed = (2.3 + boost) * dt;
      const dir = direction;

      offsetA -= speed * dir;
      offsetB += speed * dir;

      if (offsetA <= -50) offsetA += 50;
      if (offsetA > 0) offsetA -= 50;
      if (offsetB >= 0) offsetB -= 50;
      if (offsetB < -50) offsetB += 50;

      const targetSkew = Math.max(-9, Math.min(9, velocity * -8.5));
      skew += (targetSkew - skew) * 0.14;

      rowAEl.style.transform = `translate3d(${offsetA.toFixed(3)}%, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      rowBEl.style.transform = `translate3d(${offsetB.toFixed(3)}%, 0, 0) skewX(${(-skew * 0.85).toFixed(2)}deg)`;

      rafId = requestAnimationFrame(tick);
    };

    const stopObserve = observeVisibility(marquee, (isVisible) => {
      visible = isVisible;
      if (isVisible && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      } else if (!isVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    });

    return () => {
      stopObserve();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useMotion(sectionRef, ({ noReducedMotion }) => {
    const section = sectionRef.current;
    if (!noReducedMotion || !section) return;

    const heading = section.querySelector<HTMLElement>('[data-exp-heading]');
    const bandA = section.querySelector<HTMLElement>('[data-marquee-band="a"]');
    const bandB = section.querySelector<HTMLElement>('[data-marquee-band="b"]');
    const edu = section.querySelector<HTMLElement>('[data-exp-edu]');
    const certRows = gsap.utils.toArray<HTMLElement>('[data-cert-row]', section);
    const langBlock = section.querySelector<HTMLElement>('[data-lang-block]');

    if (heading) {
      gsap.fromTo(
        heading,
        { y: 56, scale: 0.92, opacity: 0.15 },
        {
          y: 0,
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

    if (bandA && bandB && marqueeRef.current) {
      gsap.fromTo(
        bandA,
        { y: -14 },
        {
          y: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: marqueeRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.4,
          },
        },
      );
      gsap.fromTo(
        bandB,
        { y: 14 },
        {
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: marqueeRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.4,
          },
        },
      );
    }

    if (edu) {
      gsap.fromTo(
        edu,
        { x: -56, y: 30, opacity: 0.1 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: edu,
            start: 'top 92%',
            end: 'top 52%',
            scrub: 0.45,
          },
        },
      );
    }

    if (certRows.length > 0) {
      gsap.fromTo(
        certRows,
        { x: 52, opacity: 0.1 },
        {
          x: 0,
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: {
            trigger: certRows[0],
            start: 'top 92%',
            end: 'top 52%',
            scrub: 0.45,
          },
        },
      );
    }

    if (langBlock) {
      gsap.fromTo(
        langBlock,
        { y: 36, opacity: 0.15 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: langBlock,
            start: 'top 94%',
            end: 'top 64%',
            scrub: 0.4,
          },
        },
      );
    }
  });

  const certifications = [
    { name: t('experience.certifications.scrum'), issuer: t('experience.certifications.scrumIssuer') },
    { name: t('experience.certifications.rpa'), issuer: t('experience.certifications.rpaIssuer') },
    { name: t('experience.certifications.docker'), issuer: null },
    { name: t('experience.certifications.efset'), issuer: null },
  ];

  return (
    <section
      ref={sectionRef}
      id="experience"
      aria-labelledby="experience-title"
      className="relative overflow-x-clip py-24 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-12 flex items-center justify-between border-b border-line/70 pb-3 lg:mb-16">
          <span className={cn(typography.monoLabel, 'text-fg-muted')}>
            <span className="tabular-nums text-primary-400">05</span> / {t('nav.experience')}
          </span>
          <span className={cn(typography.monoLabel, 'hidden text-fg-subtle sm:inline')}>
            {t('skills.title')} · {t('experience.education.title')}
          </span>
        </div>

        <div data-kinetic-block className="will-change-transform">
          <h2
            id="experience-title"
            data-exp-heading
            className={cn(typography.displaySection, 'mb-14 text-fg will-change-transform lg:mb-20')}
          >
            {t('experience.title')}
          </h2>
        </div>
      </div>

      {/* Full-bleed opposing kinetic stack bands (velocity-reactive + vertical parallax) */}
      <div
        ref={marqueeRef}
        aria-label={t('skills.title')}
        className="mb-20 flex flex-col gap-2 border-y border-line py-6 lg:mb-28 lg:py-9"
      >
        <div data-marquee-band="a" className="overflow-hidden will-change-transform">
          <div ref={rowARef} className="flex w-max items-center will-change-transform">
            {rowA.map((skill) => (
              <MarqueeItem key={`a1-${skill.name}`} skill={skill} />
            ))}
            <div aria-hidden="true" className="flex items-center">
              {rowA.map((skill) => (
                <MarqueeItem key={`a2-${skill.name}`} skill={skill} />
              ))}
            </div>
          </div>
        </div>

        <div data-marquee-band="b" className="overflow-hidden border-t border-line/50 pt-2 will-change-transform">
          <div ref={rowBRef} className="flex w-max items-center will-change-transform">
            {rowB.map((skill) => (
              <MarqueeItem key={`b1-${skill.name}`} skill={skill} />
            ))}
            <div aria-hidden="true" className="flex items-center">
              {rowB.map((skill) => (
                <MarqueeItem key={`b2-${skill.name}`} skill={skill} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Asymmetric hairline editorial split: Education, Certifications & Languages (zero cards) */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-0">
          <div
            data-exp-edu
            data-kinetic-block
            className="flex flex-col gap-5 will-change-transform lg:border-r lg:border-line lg:pr-14"
          >
            <h3 className={cn(typography.monoLabel, 'text-primary-400')}>
              {t('experience.education.title')}
            </h3>
            <p className={cn(typography.editorialRow, 'text-fg')}>
              {t('experience.education.institution')}
            </p>
            <p className={cn(typography.h4, 'font-normal text-fg-muted')}>
              {t('experience.education.degree')}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-5">
              <span className={cn(typography.monoLabel, 'text-fg-subtle')}>
                {t('experience.education.period')}
              </span>
              <span className={cn(typography.monoLabel, 'text-primary-300')}>
                {t('experience.education.year')}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-10 lg:pl-14">
            <div>
              <h3 className={cn(typography.monoLabel, 'mb-4 text-primary-400')}>
                {t('experience.certifications.title')}
              </h3>
              <ul className="border-b border-line">
                {certifications.map((cert) => (
                  <li
                    key={cert.name}
                    data-cert-row
                    className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line py-3.5 will-change-transform"
                  >
                    <span className={cn(typography.body, 'text-fg')}>{cert.name}</span>
                    {cert.issuer && (
                      <span className={cn(typography.monoLabel, 'text-fg-subtle')}>
                        {cert.issuer}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div data-lang-block className="will-change-transform">
              <h3 className={cn(typography.monoLabel, 'mb-4 text-primary-400')}>
                {t('experience.languages.title')}
              </h3>
              <ul className="grid grid-cols-2 border-y border-line">
                <li className="flex flex-col gap-1 border-r border-line py-4 pr-4">
                  <span className="font-display text-lg font-medium text-fg">
                    {t('experience.languages.spanish')}
                  </span>
                  <span className={cn(typography.monoLabel, 'text-fg-subtle')}>
                    {t('experience.languages.spanishLevel')}
                  </span>
                </li>
                <li className="flex flex-col gap-1 py-4 pl-6">
                  <span className="font-display text-lg font-medium text-fg">
                    {t('experience.languages.english')}
                  </span>
                  <span className={cn(typography.monoLabel, 'text-primary-300')}>
                    {t('experience.languages.englishLevel')}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
