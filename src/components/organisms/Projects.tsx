import { useMemo, useRef, useState } from 'react';
import { useLanguage, useMotion } from '../../hooks';
import { Container, ScrollRevealText } from '../atoms';
import { typography } from '../../config/typography';
import { getProjects } from '../../data/projects';
import { scrubFocus } from '../../lib/reveal';
import { cn } from '../../utils/helpers';
import { MirrorHall, type MirrorHallItem } from './projects/MirrorHall';
import { ProjectCardFace } from './projects/ProjectCardFace';
import { ProjectFicha } from './projects/ProjectFicha';

export function Projects() {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // The MirrorHall stage uses blur: 0 because CSS filter flattens transform-style: preserve-3d.
  useMotion(sectionRef, ({ noReducedMotion }) => {
    const section = sectionRef.current;
    if (!noReducedMotion || !section) return;

    const heading = section.querySelector<HTMLElement>('#projects-heading');
    const stage = section.querySelector<HTMLElement>('[data-projects-stage]');
    const ficha = section.querySelector<HTMLElement>('[data-projects-ficha]');

    scrubFocus(heading, { blur: 6, scale: 0.94, y: 22, opacity: 0.2, start: 'top 92%', end: 'top 62%' });
    scrubFocus(stage, { blur: 0, scale: 0.9, y: 36, opacity: 0.35, start: 'top 92%', end: 'top 52%' });
    scrubFocus(ficha, { blur: 4, scale: 0.96, y: 24, opacity: 0.25, start: 'top 94%', end: 'top 68%' });
  });

  // The provider recreates t on each of its renders, which today only happen on a language change.
  const projects = useMemo(() => getProjects(t), [t]);
  const items = useMemo<MirrorHallItem[]>(
    () =>
      projects.map((project) => ({
        id: project.id,
        label: project.statusLabel,
        title: project.title,
        // Same target as the filled button of the ficha: the demo, or the repo when there is none.
        href: project.links.live ?? project.links.repo,
        openLabel: t('projects.ui.newTab'),
        image: <ProjectCardFace id={project.id} altDesktop={project.altDesktop} />,
      })),
    [projects, t],
  );

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-labelledby="projects-heading"
      className="relative overflow-x-clip bg-ink py-section"
    >
      <Container>
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
          <h2 id="projects-heading" className={cn(typography.h2, 'text-fg')}>
            {t('projects.title')}
          </h2>
          <ScrollRevealText
            text={t('projects.subtitle')}
            dimOpacity={0.18}
            className={cn(typography.bodyLarge, 'text-balance text-fg')}
          />
        </div>
      </Container>

      <div data-projects-stage className="mt-12 md:mt-16">
        <MirrorHall
          items={items}
          ariaLabel={t('projects.ui.ringLabel')}
          previousLabel={t('projects.ui.previous')}
          nextLabel={t('projects.ui.next')}
          getCardLabel={(position, total, title) => `${position} ${t('projects.ui.cardOf')} ${total}: ${title}`}
          onActiveChange={setActiveIndex}
        />
      </div>

      <Container className="mt-10 md:mt-12">
        <div data-projects-ficha>
          <ProjectFicha projects={projects} activeIndex={activeIndex} />
        </div>
      </Container>
    </section>
  );
}
