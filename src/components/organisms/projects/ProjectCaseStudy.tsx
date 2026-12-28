import { useEffect, useRef } from 'react';
import { ArrowRight, ExternalLink, X } from 'lucide-react';
import { typography } from '../../../config/typography';
import { useLanguage } from '../../../hooks/useLanguage';
import { setSmoothScrollPaused } from '../../../lib/scroll';
import type { LocalizedProject } from '../../../types';
import { cn } from '../../../utils/helpers';
import { ProjectImage } from '../../atoms/ProjectImage';
import { ProjectGallery } from './ProjectGallery';

interface ProjectCaseStudyProps {
  open: boolean;
  projects: LocalizedProject[];
  activeIndex: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

const pad = (value: number) => String(value).padStart(2, '0');

// Fullscreen 100vw x 100dvh case study view on native <dialog> top-layer.
// Keeps the horizontal reel clean while letting visitors explore full details, gallery, and links.
export function ProjectCaseStudy({
  open,
  projects,
  activeIndex,
  onIndexChange,
  onClose,
}: ProjectCaseStudyProps) {
  const { t } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const count = projects.length;
  const project = projects[activeIndex] ?? projects[0];
  const nextIndex = count > 0 ? (activeIndex + 1) % count : 0;
  const nextProject = projects[nextIndex];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      setSmoothScrollPaused(true);
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
      setSmoothScrollPaused(false);
    }

    return () => {
      if (open) setSmoothScrollPaused(false);
    };
  }, [open]);

  useEffect(() => {
    if (open && bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [open, activeIndex]);

  if (!project) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-label={t('projects.ui.detailsTitle')}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="case-study-dialog fixed inset-0 m-0 h-[100dvh] w-screen max-h-none max-w-none overflow-hidden border-0 bg-ink p-0 text-fg open:flex open:flex-col"
    >
      {open && (
        <>
          <header className="flex shrink-0 items-center justify-between gap-4 border-b border-line bg-ink/95 px-4 py-3 backdrop-blur-md sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <span className={cn(typography.monoLabel, 'tabular-nums text-primary-400')}>
                {pad(activeIndex + 1)} / {pad(count)}
              </span>
              <span aria-hidden="true" className="h-3.5 w-px bg-line-strong" />
              <span className={cn(typography.monoLabel, 'truncate text-fg')}>{project.title}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t('projects.ui.closeView')}
              className={cn(
                typography.monoLabel,
                'inline-flex min-h-target shrink-0 items-center gap-2 border border-line-strong px-3.5 text-fg transition-colors duration-fast ease-out pointer-fine:hover:border-primary-400 pointer-fine:hover:text-primary-300',
              )}
            >
              <span className="hidden sm:inline">{t('projects.ui.closeView')}</span>
              <X size={16} aria-hidden="true" />
            </button>
          </header>

          <div ref={bodyRef} className="flex-1 overflow-y-auto px-4 py-10 sm:px-8 md:py-14">
            <article className="mx-auto flex w-full max-w-5xl flex-col gap-10">
              <div className="flex flex-col gap-4 border-b border-line pb-8">
                <p className={cn(typography.monoLabel, 'flex flex-wrap items-center gap-2.5 text-fg-muted')}>
                  {project.tier === 'featured' && (
                    <span className="text-primary-400">{t('projects.ui.featured')}</span>
                  )}
                  <span>{project.category}</span>
                  <span aria-hidden="true" className="text-fg-subtle">·</span>
                  <span className="tabular-nums">{project.year}</span>
                  <span aria-hidden="true" className="text-fg-subtle">·</span>
                  <span className={project.status === 'production' ? 'text-success' : undefined}>
                    {project.statusLabel}
                  </span>
                </p>

                <h3 className={cn(typography.displaySection, 'text-fg')}>{project.title}</h3>
                <p className={cn(typography.bodyLarge, 'max-w-2xl text-fg-muted')}>
                  {project.caption}
                </p>
              </div>

              <div className="aspect-[16/10] w-full overflow-hidden border border-line-strong bg-surface/60">
                <ProjectImage
                  projectId={project.id}
                  name="desktop"
                  alt={project.altDesktop}
                  sizes="(min-width: 1024px) 1024px, 95vw"
                  className="h-full w-full object-cover"
                />
              </div>

              <p className={cn(typography.bodyLarge, 'max-w-prose text-pretty text-fg')}>
                {project.description}
              </p>

              {project.highlights.length > 0 && (
                <ul className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
                  {project.highlights.map((highlight, idx) => (
                    <li
                      key={highlight}
                      className="flex flex-col gap-2 border-b border-line py-5 sm:pr-6"
                    >
                      <span className={cn(typography.monoLabel, 'tabular-nums text-primary-400')}>
                        {pad(idx + 1)}
                      </span>
                      <span className={cn(typography.bodySmall, 'text-fg')}>{highlight}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-col gap-4">
                <h4 className={cn(typography.monoLabel, 'text-fg-subtle')}>
                  {t('projects.ui.galleryTitle')}
                </h4>
                <ProjectGallery project={project} />
              </div>

              <div className="flex flex-col gap-4 border-t border-line pt-8">
                <h4 className={cn(typography.monoLabel, 'text-fg-subtle')}>
                  {t('projects.ui.technologies')}
                </h4>
                <ul aria-label={t('projects.ui.technologies')} className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <li
                      key={tech}
                      className={cn(
                        typography.monoLabel,
                        'border border-line-strong px-3 py-1.5 text-fg-muted',
                      )}
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>

              {project.privateCode && (
                <p className={cn(typography.monoLabel, 'border-l-2 border-primary-500 pl-4 text-fg-muted')}>
                  {t('projects.ui.privateCode')}
                </p>
              )}

              {(project.links.live || project.links.repo) && (
                <div className="flex flex-wrap gap-3 pt-2">
                  {project.links.live && (
                    <a
                      href={project.links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        typography.monoLabel,
                        'inline-flex min-h-target items-center gap-2 border border-primary-500 bg-primary-600 px-5 text-fg transition-colors duration-fast ease-out pointer-fine:hover:bg-primary-500',
                      )}
                    >
                      <span>
                        {t('projects.ui.demo')}
                        <span className="sr-only"> {t('projects.ui.newTab')}</span>
                      </span>
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  )}
                  {project.links.repo && (
                    <a
                      href={project.links.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        typography.monoLabel,
                        'inline-flex min-h-target items-center gap-2 border border-line-control px-5 text-fg transition-colors duration-fast ease-out pointer-fine:hover:border-primary-400 pointer-fine:hover:text-primary-300',
                      )}
                    >
                      <span>
                        {t('projects.ui.code')}
                        <span className="sr-only"> {t('projects.ui.newTab')}</span>
                      </span>
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </article>
          </div>

          {nextProject && (
            <button
              type="button"
              onClick={() => onIndexChange(nextIndex)}
              className="group flex shrink-0 items-center justify-between gap-4 border-t border-line bg-surface/90 px-4 py-4 text-left transition-colors duration-fast ease-out pointer-fine:hover:bg-primary-600/15 sm:px-8 sm:py-5"
            >
              <div className="flex flex-col gap-1">
                <span className={cn(typography.monoLabel, 'text-primary-400')}>
                  {t('projects.ui.nextProject')}
                </span>
                <span className="font-display text-lg font-semibold tracking-[-0.02em] text-fg sm:text-2xl">
                  <span className="mr-2 tabular-nums text-fg-subtle">{pad(nextIndex + 1)}</span>
                  {nextProject.title}
                </span>
              </div>
              <ArrowRight
                size={22}
                aria-hidden="true"
                className="shrink-0 text-primary-400 transition-transform duration-fast ease-out group-hover:translate-x-1.5"
              />
            </button>
          )}
        </>
      )}
    </dialog>
  );
}
