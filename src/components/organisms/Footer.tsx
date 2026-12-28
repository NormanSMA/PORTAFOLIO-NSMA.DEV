import { typography } from '../../config/typography';
import { navItems } from '../../data/navigation';
import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../utils/helpers';
import { Logo } from '../atoms/Logo';
import { SectionLink } from '../atoms/SectionLink';

// Minimal single-band editorial footer keeping the page calm and focused.
export function Footer() {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-line bg-ink/85 px-4 py-10 backdrop-blur-sm sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex flex-col items-start gap-2">
            <SectionLink
              sectionId="home"
              aria-label={t('nav.logoAria')}
              className="inline-flex min-h-target items-center"
            >
              <Logo size="lg" />
            </SectionLink>
            <p className={cn(typography.bodySmall, 'max-w-xs text-fg-muted')}>
              {t('footer.tagline')}
            </p>
          </div>

          <nav aria-label={t('footer.ariaNav')}>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {navItems.map(({ id, labelKey }) => (
                <li key={id}>
                  <SectionLink
                    sectionId={id}
                    className={cn(
                      typography.monoLabel,
                      'inline-flex min-h-target items-center text-fg-muted transition-colors duration-fast ease-out pointer-fine:hover:text-primary-300',
                    )}
                  >
                    {t(labelKey)}
                  </SectionLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className={cn(typography.monoLabel, 'border-t border-line/70 pr-16 pt-6 text-fg-subtle')}>
          © <span suppressHydrationWarning>{currentYear}</span> Norman Martínez · {t('footer.rights')}
        </p>
      </div>
    </footer>
  );
}
