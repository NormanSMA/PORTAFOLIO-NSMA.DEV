import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { APP_CONFIG } from '../../config/constants';
import { typography } from '../../config/typography';
import { socialLinks } from '../../data/social';
import { useLanguage, useMotion } from '../../hooks';
import { gsap } from '../../lib/gsap';
import { cn } from '../../utils/helpers';
import { ScrollRevealText } from '../atoms';

// Act 06: Monumental poster close over the converging cobalt 3D portal with full-width hairline channel rows.
export function Contact() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);

  useMotion(sectionRef, ({ noReducedMotion }) => {
    const section = sectionRef.current;
    if (!noReducedMotion || !section) return;

    const line1 = section.querySelector<HTMLElement>('[data-contact-line="1"]');
    const line2 = section.querySelector<HTMLElement>('[data-contact-line="2"]');

    if (line1 && line2) {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 85%',
            end: 'center 55%',
            scrub: 0.45,
          },
        })
        .fromTo(line1, { xPercent: -6, opacity: 0.25 }, { xPercent: 0, opacity: 1, ease: 'none' }, 0)
        .fromTo(line2, { xPercent: 6, opacity: 0.25 }, { xPercent: 0, opacity: 1, ease: 'none' }, 0);
    }
  });

  const channelLabel = (name: string) => {
    const lower = name.toLowerCase();
    if (lower === 'email') return t('contact.channels.email');
    if (lower === 'github') return t('contact.channels.github');
    return t('contact.channels.linkedin');
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-title"
      className="relative overflow-x-clip px-4 pb-20 pt-24 sm:px-6 lg:px-10 lg:pb-28 lg:pt-36"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-12 flex items-center justify-between border-b border-line/70 pb-3 lg:mb-16">
          <span className={cn(typography.monoLabel, 'text-fg-muted')}>
            <span className="tabular-nums text-primary-400">06</span> / {t('nav.contact')}
          </span>
          <span className={cn(typography.monoLabel, 'text-primary-300')}>
            {t('contact.availability')}
          </span>
        </div>

        <h2
          id="contact-title"
          className="mb-10 flex flex-col gap-1 sm:gap-2 lg:mb-14"
        >
          <span
            data-contact-line="1"
            className={cn(typography.poster, 'block text-fg will-change-transform')}
          >
            {t('contact.ctaLine1')}
          </span>
          <span
            data-contact-line="2"
            className={cn(
              typography.poster,
              'block self-end text-right text-primary-400 will-change-transform',
            )}
          >
            {t('contact.ctaLine2')}
          </span>
        </h2>

        <div className="mb-14 flex flex-col gap-6 border-t border-line pt-8 md:flex-row md:items-end md:justify-between">
          <ScrollRevealText
            text={t('contact.description')}
            dimOpacity={0.2}
            start="top 90%"
            end="bottom 70%"
            className={cn(typography.bodyLarge, 'max-w-md text-fg-muted')}
          />

          <a
            href={`mailto:${APP_CONFIG.email}`}
            data-cursor="open"
            className="group inline-flex min-h-target w-fit items-center gap-3 border-b-2 border-primary-500 pb-1 font-display text-[clamp(1.15rem,2.4vw,2rem)] font-medium tracking-[-0.02em] text-fg transition-colors duration-fast ease-out pointer-fine:hover:border-primary-300 pointer-fine:hover:text-primary-300"
          >
            <span className="break-all">{APP_CONFIG.email}</span>
            <ArrowUpRight
              size={22}
              aria-hidden="true"
              className="shrink-0 text-primary-400 transition-transform duration-fast ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>

        <ul
          aria-label={t('contact.channels.label')}
          className="border-b border-line"
        >
          {socialLinks.map((social, index) => {
            const isExternal = social.url.startsWith('http');
            return (
              <li key={social.name} className="border-t border-line">
                <a
                  href={social.url}
                  data-cursor="open"
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  className="group flex min-h-target items-center justify-between gap-4 py-6 pr-16 transition-colors duration-fast ease-out sm:py-7 pointer-fine:hover:bg-primary-600/10"
                >
                  <span className="flex min-w-0 items-baseline gap-4 sm:gap-8">
                    <span className={cn(typography.monoLabel, 'tabular-nums text-primary-400')}>
                      0{index + 1}
                    </span>
                    <span className="font-display text-2xl font-medium tracking-[-0.02em] text-fg transition-transform duration-fast ease-out group-hover:translate-x-2 sm:text-3xl">
                      {channelLabel(social.name)}
                    </span>
                    <span className={cn(typography.bodySmall, 'hidden truncate text-fg-subtle md:inline')}>
                      {social.label}
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-2 text-fg-muted transition-all duration-fast ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-400">
                    {isExternal && <span className="sr-only">{t('contact.channels.newTab')}</span>}
                    <ArrowUpRight size={22} aria-hidden="true" />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
