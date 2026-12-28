import { useMemo, useState } from 'react';
import { getProjects } from '../../data/projects';
import { useLanguage } from '../../hooks';
import { HorizontalReel } from './projects/HorizontalReel';
import { ProjectCaseStudy } from './projects/ProjectCaseStudy';

// Act 03: Pinned horizontal showcase on desktop, swipe snap rail on mobile,
// opening a full-viewport case study on click.
export function Projects() {
  const { language, t } = useLanguage();
  const projects = useMemo(() => getProjects(t), [t]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      id="projects"
      data-lang={language}
      aria-label={t('projects.title')}
      className="relative w-full"
    >
      <HorizontalReel
        projects={projects}
        onOpenProject={(index) => setOpenIndex(index)}
      />
      <ProjectCaseStudy
        open={openIndex !== null}
        projects={projects}
        activeIndex={openIndex ?? 0}
        onIndexChange={(index) => setOpenIndex(index)}
        onClose={() => setOpenIndex(null)}
      />
    </section>
  );
}
