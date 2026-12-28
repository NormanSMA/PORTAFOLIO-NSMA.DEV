import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { APP_CONFIG } from '../../config/constants';
import { typography } from '../../config/typography';
import { socialLinks } from '../../data/social';
import { useLanguage, useMotion } from '../../hooks';
import { useVelocityMomentum } from '../../hooks/useVelocityMomentum';
import { gsap } from '../../lib/gsap';
import { cn } from '../../utils/helpers';
import { ScrollRevealText } from '../atoms';

// Act 06: Dramatic converging poster headline, email CTA pop, and sweeping hairline channel rows
// configured to settle cleanly at opacity: 1 at the bottom of the page.
export function Contact() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);

  useVelocityMomentum(sectionRef);

  useMotion(sectionRef, ({ noReducedMotion, desktop }) => {
    const section = sectionRef.current;
    if (!noReducedMotion || !section) return;

    const line1 = section.querySelector<HTMLElement>('[data-contact-line="1"]');
    const line2 = section.querySelector<HTMLElement>('[data-contact-line="2"]');
    const emailWrap = section.querySelector<HTMLElement>('[data-contact-email]');
    const rows = gsap.utils.toArray<HTMLElement>('[data-contact-row]', section);

    if (line1 && line2) {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 92%',
            end: 'top 42%',
            scrub: 0.45,
          },
        })
        .fromTo(
          line1,
          desktop
            ? { xPercent: -26, skewX: -6, opacity: 0.15 }
            : { xPercent: -8, y: 24, opacity: 0.2 },
          desktop
            ? { xPercent: 0, skewX: 0, opacity: 1, ease: 'none' }
            : { xPercent: 0, y: 0, opacity: 1, ease: 'none' },
          0,
        )
        .fromTo(
          line2,
          desktop
            ? { xPercent: 26, skewX: 6, opacity: 0.15 }
            : { xPercent: 8, y: 24, opacity: 0.2 },
          desktop
            ? { xPercent: 0, skewX: 0, opacity: 1, ease: 'none' }
            : { xPercent: 0, y: 0, opacity: 1, ease: 'none' },
          0,
        );
    }

    if (emailWrap) {
      gsap.fromTo(
        emailWrap,
        desktop
          ? { y: 44, scale: 0.92, opacity: 0.15 }
          : { y: 34, scale: 0.96, opacity: 0.18 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: emailWrap,
            start: 'top 94%',
            end: 'top 60%',
            scrub: 0.4,
          },
        },
      );
    }

    rows.forEach((row) => {
      const line = row.querySelector<HTMLElement>('[data-contact-row-line]');
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: row,
          start: 'top 96%',
          end: 'bottom 95%',
          scrub: 0.4,
        },
      });
      tl.fromTo(
        row,
        desktop
          ? { x: -40, y: 32, opacity: 0.15 }
          : { y: 34, x: 0, scale: 0.97, opacity: 0.18 },
        { x: 0, y: 0, scale: 1, opacity: 1, ease: 'none' },
        0,
      );
      if (line) {
        tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0);
      }
    });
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
        <div data-kinetic-block className="will-change-transform">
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
        </div>

        <div className="mb-14 flex flex-col gap-6 border-t border-line pt-8 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-4">
            <ScrollRevealText
              text={t('contact.description')}
              dimOpacity={0.2}
              start="top 94%"
              end="bottom 78%"
              className={cn(typography.bodyLarge, 'max-w-md text-fg-muted')}
            />
            <p className={cn(typography.monoLabel, 'inline-flex items-center gap-2.5 text-primary-300')}>
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-pill bg-primary-400 ring-4 ring-primary-500/20"
              />
              <span>{t('contact.availability')}</span>
            </p>
          </div>

          <div data-contact-email className="will-change-transform">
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
        </div>

        <ul
          aria-label={t('contact.channels.label')}
          className="border-b border-line"
        >
          {socialLinks.map((social) => {
            const isExternal = social.url.startsWith('http');
            return (
              <li
                key={social.name}
                data-contact-row
                className="relative border-t border-line will-change-transform"
              >
                <div
                  data-contact-row-line
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -top-px h-[2px] origin-left bg-gradient-to-r from-primary-500 via-primary-400 to-transparent will-change-transform"
                />
                <a
                  href={social.url}
                  data-cursor="open"
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  className="group flex min-h-target items-center justify-between gap-4 py-6 pr-16 transition-colors duration-fast ease-out sm:py-7 pointer-fine:hover:bg-primary-600/10"
                >
                  <span className="flex min-w-0 items-baseline gap-4 sm:gap-8">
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
