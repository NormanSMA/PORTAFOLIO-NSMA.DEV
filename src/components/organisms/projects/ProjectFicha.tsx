import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../../hooks/useLanguage';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import type { LocalizedProject } from '../../../types';
import { ProjectDetails } from './ProjectDetails';
import './projectFicha.css';

interface ProjectFichaProps {
  projects: LocalizedProject[];
  activeIndex: number;
}

// No box of its own: the ficha is the caption of the ring above it, so it sits straight on the section.
// On desktop (>= 768px) a lightweight high-water mark prevents vertical layout jumps without mounting 9 hidden clones.
export function ProjectFicha({ projects, activeIndex }: ProjectFichaProps) {
  const { t, language } = useLanguage();
  const active = projects[activeIndex] ?? projects[0];
  const isDesktop = useMediaQuery('(min-width: 768px)', false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [minHeight, setMinHeight] = useState(0);
  const widthRef = useRef(0);

  useEffect(() => {
    setMinHeight(0);
  }, [language, isDesktop]);

  useEffect(() => {
    const el = contentRef.current;
    if (!isDesktop || !el || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(([entry]) => {
      const { height, width } = entry.contentRect;
      if (Math.abs(width - widthRef.current) > 8) {
        widthRef.current = width;
        setMinHeight(Math.ceil(height));
        return;
      }
      setMinHeight((prev) => (height > prev ? Math.ceil(height) : prev));
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [isDesktop, active.id]);

  return (
    <div
      role="region"
      aria-label={t('projects.ui.detailsTitle')}
      className="mx-auto w-full max-w-4xl"
      style={isDesktop && minHeight > 0 ? { minHeight } : undefined}
    >
      <p className="sr-only" aria-live="polite">
        {`${active.title} — ${active.statusLabel} (${activeIndex + 1} / ${projects.length})`}
      </p>
      {/* The key restarts the entrance animation (projectFicha.css) on every project change. */}
      <div ref={contentRef} key={active.id} className="ficha-enter">
        <ProjectDetails project={active} />
      </div>
    </div>
  );
}
