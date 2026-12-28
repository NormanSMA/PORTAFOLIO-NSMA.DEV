import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { typography } from '../../config/typography';
import { navItems, sectionIds } from '../../data/navigation';
import { socialLinks } from '../../data/social';
import { useLanguage } from '../../hooks';
import { useActiveSection } from '../../hooks/useActiveSection';
import { setSmoothScrollPaused } from '../../lib/scroll';
import { getScrollMetrics, subscribeScrollMetrics } from '../../lib/scrollMetrics';
import { cn } from '../../utils/helpers';
import { Logo } from '../atoms/Logo';
import { SectionLink } from '../atoms/SectionLink';

const MENU_ID = 'site-curtain-menu';
const pad = (value: number) => String(value).padStart(2, '0');

export function Navbar() {
  const { language, t, toggleLanguage } = useLanguage();
  const activeId = useActiveSection(sectionIds);
  const [menuOpen, setMenuOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const activeIndex = Math.max(
    0,
    navItems.findIndex((item) => item.id === activeId),
  );
  const activeLabel = t(navItems[activeIndex]?.labelKey ?? 'nav.home');

  useEffect(() => {
    const bar = progressBarRef.current;
    if (!bar) return;
    bar.style.transform = `scaleX(${getScrollMetrics().progress.toFixed(4)})`;
    return subscribeScrollMetrics((metrics) => {
      bar.style.transform = `scaleX(${metrics.progress.toFixed(4)})`;
    });
  }, []);

  useEffect(() => {
    setSmoothScrollPaused(menuOpen);
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      setSmoothScrollPaused(false);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[60] border-b border-line/70 bg-ink/80 backdrop-blur-md">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] bg-line/40"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-primary-600 via-primary-400 to-primary-200 will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:h-[4.25rem] lg:px-10">
          <div className="flex min-w-0 items-center gap-4">
            <SectionLink
              sectionId="home"
              aria-label={t('nav.logoAria')}
              onNavigate={closeMenu}
              className="inline-flex min-h-target shrink-0 items-center rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Logo />
            </SectionLink>
            <span aria-hidden="true" className="hidden h-4 w-px bg-line-strong sm:block" />
            <p
              aria-label={t('nav.chapterLabel')}
              className={cn(
                typography.monoLabel,
                'hidden items-center gap-2 truncate text-fg-muted sm:flex',
              )}
            >
              <span className="tabular-nums text-primary-400">{pad(activeIndex + 1)}</span>
              <span aria-hidden="true" className="text-fg-subtle">/</span>
              <span className="text-fg">{activeLabel}</span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={t('nav.langAria')}
              className={cn(
                typography.monoLabel,
                'inline-flex min-h-target min-w-target items-center justify-center border border-line-strong px-3 text-fg transition-colors duration-fast ease-out pointer-fine:hover:border-primary-400 pointer-fine:hover:text-primary-300',
              )}
            >
              {language === 'es' ? 'EN' : 'ES'}
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={menuOpen}
              aria-controls={MENU_ID}
              aria-label={menuOpen ? t('nav.closeMenuAria') : t('nav.menuAria')}
              onClick={() => setMenuOpen((prev) => !prev)}
              className={cn(
                typography.monoLabel,
                'inline-flex min-h-target items-center gap-2 border border-line-strong bg-ink/60 px-3.5 text-fg transition-colors duration-fast ease-out pointer-fine:hover:border-primary-400 pointer-fine:hover:bg-primary-600/15 sm:px-4',
              )}
            >
              <span>{menuOpen ? t('nav.closeMenu') : t('nav.menu')}</span>
              {menuOpen ? (
                <X size={15} aria-hidden="true" />
              ) : (
                <Menu size={15} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <div
        id={MENU_ID}
        role="dialog"
        aria-modal="true"
        aria-label={t('nav.menuTitle')}
        hidden={!menuOpen}
        className={cn(
          'fixed inset-0 z-overlay flex flex-col justify-between bg-ink/95 px-5 pb-8 pt-24 backdrop-blur-xl transition-opacity duration-base ease-expo sm:px-8 lg:px-14',
          menuOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        <nav aria-label={t('nav.ariaLabel')} className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center">
          <ul className="border-b border-line">
            {navItems.map(({ id, labelKey }, index) => {
              const isActive = id === activeId;
              return (
                <li key={id} className="border-t border-line">
                  <SectionLink
                    sectionId={id}
                    aria-current={isActive ? 'location' : undefined}
                    onNavigate={closeMenu}
                    className="group flex min-h-target items-baseline justify-between gap-4 py-3.5 transition-colors duration-fast ease-out sm:py-5"
                  >
                    <span className="flex items-baseline gap-4 sm:gap-8">
                      <span className={cn(typography.monoLabel, 'tabular-nums text-primary-400')}>
                        {pad(index + 1)}
                      </span>
                      <span
                        className={cn(
                          'font-display text-[clamp(2rem,6vw,4.5rem)] font-semibold leading-none tracking-[-0.04em] transition-transform duration-fast ease-out group-hover:translate-x-3',
                          isActive ? 'text-primary-400' : 'text-fg group-hover:text-primary-300',
                        )}
                      >
                        {t(labelKey)}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={28}
                      aria-hidden="true"
                      className="shrink-0 text-fg-subtle transition-all duration-fast ease-out group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary-400"
                    />
                  </SectionLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 pt-6">
          <p className={cn(typography.monoLabel, 'text-fg-muted')}>
            {t('hero.availability')}
          </p>
          <ul className="flex flex-wrap items-center gap-6">
            {socialLinks.map((social) => {
              const isExternal = social.url.startsWith('http');
              return (
                <li key={social.name}>
                  <a
                    href={social.url}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className={cn(
                      typography.monoLabel,
                      'inline-flex min-h-target items-center gap-1.5 text-fg-muted transition-colors duration-fast ease-out pointer-fine:hover:text-primary-300',
                    )}
                  >
                    <span>{social.name}</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </>
  );
}
