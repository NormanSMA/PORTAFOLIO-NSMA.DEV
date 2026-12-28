import { useLanguage } from '../../hooks/useLanguage';
import { useScrollPast } from '../../hooks/useScrollPast';
import { scrollToSection } from '../../lib/scroll';
import { cn } from '../../utils/helpers';

const SHOW_AFTER = 600;

export function ScrollToTop() {
  const { t } = useLanguage();
  const isVisible = useScrollPast(SHOW_AFTER);

  return (
    <button
      type="button"
      onClick={() => scrollToSection('home')}
      aria-label={t('common.backToTop')}
      // inert keeps the hidden button out of the tab order and the accessibility tree.
      inert={!isVisible}
      className={cn(
        'fixed bottom-6 right-gutter z-nav inline-flex h-11 w-11 items-center justify-center border border-line-control bg-ink/85 text-fg backdrop-blur-sm',
        'transition-[opacity,transform,border-color,color] duration-fast ease-out motion-reduce:transition-none pointer-fine:hover:border-primary-400 pointer-fine:hover:text-primary-300',
        isVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
