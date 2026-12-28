import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { typography } from '../../../config/typography';
import { useLanguage, useMotion } from '../../../hooks';
import { gsap, ScrollTrigger } from '../../../lib/gsap';
import { scrollToY } from '../../../lib/scroll';
import type { LocalizedProject } from '../../../types';
import { cn } from '../../../utils/helpers';
import { ProjectImage } from '../../atoms/ProjectImage';
import './horizontalReel.css';

interface HorizontalReelProps {
  projects: LocalizedProject[];
  onOpenProject: (index: number) => void;
}

const pad = (value: number) => String(value).padStart(2, '0');
const DESKTOP_SIZES = '(min-width: 1280px) 780px, (min-width: 1024px) 62vw, 86vw';

export function HorizontalReel({ projects, onOpenProject }: HorizontalReelProps) {
  const { t } = useLanguage();
  const rootRef = useRef<HTMLDivElement>(null);
  const mobileRailRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const count = projects.length;

  useMotion(
    rootRef,
    ({ noReducedMotion, desktop }) => {
      const root = rootRef.current;
      if (!root || count === 0) return;

      if (!noReducedMotion) {
        triggerRef.current = null;
        return;
      }

      if (!desktop) {
        triggerRef.current = null;
        const mobileHead = root.querySelector<HTMLElement>('[data-projects-mobile-head]');
        const mobileRailWrap = root.querySelector<HTMLElement>('[data-projects-mobile-rail-wrap]');
        const mobileImgs = gsap.utils.toArray<HTMLElement>('[data-reel-mobile-img]', root);

        if (mobileHead) {
          gsap.fromTo(
            mobileHead,
            { y: 42, opacity: 0.15 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: mobileHead,
                start: 'top 92%',
                end: 'top 56%',
                scrub: 0.4,
              },
            },
          );
        }

        if (mobileRailWrap) {
          gsap.fromTo(
            mobileRailWrap,
            { scale: 0.92, y: 48, opacity: 0.35 },
            {
              scale: 1,
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: mobileRailWrap,
                start: 'top 92%',
                end: 'top 42%',
                scrub: 0.45,
              },
            },
          );
        }

        if (mobileImgs.length > 0) {
          gsap.fromTo(
            mobileImgs,
            { scale: 1.16 },
            {
              scale: 1.0,
              ease: 'none',
              scrollTrigger: {
                trigger: mobileRailWrap ?? root,
                start: 'top 90%',
                end: 'bottom 25%',
                scrub: 0.45,
              },
            },
          );
        }
        return;
      }

      const pinStage = root.querySelector<HTMLElement>('[data-projects-pin]');
      const desktopHeading = root.querySelector<HTMLElement>('[data-projects-heading]');
      const track = root.querySelector<HTMLElement>('[data-reel-track]');
      const progressBar = root.querySelector<HTMLElement>('[data-reel-progress]');
      const slides = gsap.utils.toArray<HTMLElement>('[data-reel-slide]', root);
      const imgs = gsap.utils.toArray<HTMLElement>('[data-reel-img]', root);
      const badges = gsap.utils.toArray<HTMLElement>('[data-reel-badge]', root);
      const metas = gsap.utils.toArray<HTMLElement>('[data-reel-meta]', root);

      if (!pinStage || !track) {
        triggerRef.current = null;
        return;
      }

      if (desktopHeading) {
        gsap.fromTo(
          desktopHeading,
          { y: 48, opacity: 0.15 },
          {
            y: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: pinStage,
              start: 'top 90%',
              end: 'top 35%',
              scrub: 0.45,
            },
          },
        );
      }

      const skewTo = gsap.quickTo(slides, 'skewX', { duration: 0.3, ease: 'power3.out' });
      const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + 112);

      const applyDepthWave = (p: number) => {
        slides.forEach((slide, i) => {
          const centerP = count > 1 ? i / (count - 1) : 0;
          const dist = Math.abs(p - centerP) * Math.max(count - 1, 1);
          const offset = Math.max(-1, Math.min(1, (p - centerP) * Math.max(count - 1, 1) * 0.55));
          const scale = 1 - Math.min(dist, 1.3) * 0.11;
          const opacity = 1 - Math.min(dist, 1.4) * 0.36;

          gsap.set(slide, { scale, opacity });
          if (imgs[i]) gsap.set(imgs[i], { xPercent: offset * -11 });
          if (badges[i]) gsap.set(badges[i], { x: offset * 24 });
          if (metas[i]) gsap.set(metas[i], { x: offset * 34 });
        });
      };

      applyDepthWave(0);

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinStage,
          start: 'top top',
          end: () => `+=${Math.max(getDistance() * 1.05, 1100)}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            if (progressBar) progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
            const idx = Math.round(p * Math.max(count - 1, 0));
            setActiveIndex(idx);

            const vel = self.getVelocity() / 1000;
            const skew = Math.max(-6, Math.min(6, vel * -4.2));
            skewTo(skew);

            applyDepthWave(p);
          },
          onScrubComplete: () => {
            skewTo(0);
          },
        },
      });

      triggerRef.current = tween.scrollTrigger ?? null;

      return () => {
        triggerRef.current = null;
        skewTo(0);
      };
    },
    [count],
  );

  const jumpToDesktop = (index: number) => {
    const clamped = Math.max(0, Math.min(count - 1, index));
    const st = triggerRef.current;
    if (st && count > 1) {
      const targetY = st.start + (st.end - st.start) * (clamped / (count - 1));
      scrollToY(targetY);
      return;
    }
    setActiveIndex(clamped);
    const rail = mobileRailRef.current;
    const card = rail?.children[clamped] as HTMLElement | undefined;
    if (card && typeof card.scrollIntoView === 'function') {
      card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  const handleMobileScroll = () => {
    const rail = mobileRailRef.current;
    if (!rail || count === 0) return;
    const center = rail.scrollLeft + rail.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(rail.children).forEach((child, index) => {
      const el = child as HTMLElement;
      const dist = Math.abs(el.offsetLeft + el.offsetWidth / 2 - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = index;
      }
    });
    if (best !== activeIndex) setActiveIndex(best);
  };

  if (count === 0) return null;

  return (
    <div ref={rootRef} className="w-full overflow-x-clip">
      {/* Desktop pinned horizontal showcase with center-focus depth wave & multi-layer parallax */}
      <div
        data-projects-pin
        className="hidden h-[100svh] w-full flex-col justify-between overflow-x-clip px-6 pb-4 pt-20 lg:flex lg:px-10"
      >
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-2.5">
          <div className="flex items-end justify-between gap-6 border-b border-line/70 pb-2.5">
            <div className="flex flex-col gap-1">
              <span className={cn(typography.monoLabel, 'text-fg-muted')}>
                <span className="tabular-nums text-primary-400">03</span> / {t('projects.title')}
              </span>
              <h2
                id="projects-title-desktop"
                data-projects-heading
                className="font-display text-[clamp(2rem,4.6vw,4.25rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-fg will-change-transform"
              >
                {t('projects.title')}
              </h2>
            </div>

            <div className="flex flex-col items-end gap-1">
              <p className="font-display text-2xl font-semibold tabular-nums tracking-[-0.03em] text-fg xl:text-3xl">
                <span className="text-primary-400">{pad(activeIndex + 1)}</span>
                <span className="mx-1.5 text-fg-subtle">/</span>
                <span className="text-fg-muted">{pad(count)}</span>
              </p>
              <span className={cn(typography.monoLabel, 'text-fg-subtle')}>
                {t('projects.ui.scrollHint')}
              </span>
            </div>
          </div>

          <div aria-hidden="true" className="h-px w-full bg-line/60">
            <div
              data-reel-progress
              className="h-[2px] w-full origin-left bg-gradient-to-r from-primary-600 via-primary-400 to-primary-200 will-change-transform"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>

        <div className="my-auto flex w-full items-center py-2">
          <div
            data-reel-track
            className="flex items-stretch gap-8 pl-[4vw] pr-[12vw] will-change-transform xl:gap-12"
          >
            {projects.map((project, index) => (
              <article
                key={project.id}
                data-reel-slide
                className="hr-slide-desktop group flex w-[min(58vw,66svh)] max-w-[780px] shrink-0 origin-center flex-col gap-3 will-change-transform"
              >
                <button
                  type="button"
                  data-cursor="viewCase"
                  onClick={() => onOpenProject(index)}
                  aria-label={`${t('projects.ui.viewCase')}: ${project.title}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden border border-line-strong bg-surface/60 text-left transition-colors duration-fast ease-out pointer-fine:hover:border-primary-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <div
                    data-reel-img
                    className="h-full w-full scale-[1.16] will-change-transform"
                  >
                    <ProjectImage
                      projectId={project.id}
                      name="desktop"
                      alt={project.altDesktop}
                      sizes={DESKTOP_SIZES}
                      className="h-full w-full object-cover transition-transform duration-base ease-expo pointer-fine:group-hover:scale-[1.03]"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent"
                  />
                  <span
                    data-reel-badge
                    className={cn(
                      typography.monoLabel,
                      'absolute left-4 top-4 border border-fg/20 bg-ink/75 px-2.5 py-1 text-fg backdrop-blur-sm will-change-transform',
                    )}
                  >
                    {pad(index + 1)}
                  </span>
                </button>

                <div
                  data-reel-meta
                  className="flex items-start justify-between gap-6 border-t border-line pt-4 will-change-transform"
                >
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <p className={cn(typography.monoLabel, 'flex flex-wrap items-center gap-2 text-fg-muted')}>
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
                    <h3 className="font-display text-[clamp(1.6rem,2.6vw,2.35rem)] font-semibold leading-tight tracking-[-0.03em] text-fg">
                      {project.title}
                    </h3>
                    <p className={cn(typography.bodySmall, 'line-clamp-1 max-w-prose text-fg-muted')}>
                      {project.caption}
                    </p>
                  </div>

                  <button
                    type="button"
                    data-cursor="viewCase"
                    onClick={() => onOpenProject(index)}
                    className={cn(
                      typography.monoLabel,
                      'inline-flex min-h-target shrink-0 items-center gap-2 border border-line-strong px-4 text-fg transition-colors duration-fast ease-out pointer-fine:hover:border-primary-400 pointer-fine:hover:bg-primary-600/20',
                    )}
                  >
                    <span>{t('projects.ui.viewCase')}</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 border-t border-line/70 pr-16 pt-3">
          <div className="flex items-center gap-1.5" role="group" aria-label={t('projects.ui.ringLabel')}>
            {projects.map((project, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => jumpToDesktop(index)}
                  aria-label={`${pad(index + 1)} ${project.title}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    typography.monoLabel,
                    'min-h-target min-w-[2.5rem] border px-2 tabular-nums transition-colors duration-fast ease-out',
                    isActive
                      ? 'border-primary-400 bg-primary-600/25 text-primary-200'
                      : 'border-line text-fg-subtle pointer-fine:hover:border-line-control pointer-fine:hover:text-fg',
                  )}
                >
                  {pad(index + 1)}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => jumpToDesktop(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label={t('projects.ui.previous')}
              className="inline-flex min-h-target min-w-target items-center justify-center border border-line-strong text-fg transition-colors duration-fast ease-out disabled:opacity-35 pointer-fine:hover:border-primary-400"
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => jumpToDesktop(activeIndex + 1)}
              disabled={activeIndex === count - 1}
              aria-label={t('projects.ui.next')}
              className="inline-flex min-h-target min-w-target items-center justify-center border border-line-strong text-fg transition-colors duration-fast ease-out disabled:opacity-35 pointer-fine:hover:border-primary-400"
            >
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / tablet touch horizontal snap rail (never traps vertical scroll) */}
      <div className="px-4 py-20 sm:px-6 lg:hidden">
        <div
          data-projects-mobile-head
          className="mb-8 flex items-end justify-between gap-4 border-b border-line/70 pb-4 will-change-transform"
        >
          <div className="flex flex-col gap-2">
            <span className={cn(typography.monoLabel, 'text-fg-muted')}>
              <span className="tabular-nums text-primary-400">03</span> / {t('projects.title')}
            </span>
            <h2 id="projects-title-mobile" className={cn(typography.displaySection, 'text-fg')}>
              {t('projects.title')}
            </h2>
          </div>
          <p className="font-display text-lg font-semibold tabular-nums text-fg">
            <span className="text-primary-400">{pad(activeIndex + 1)}</span>
            <span className="mx-1 text-fg-subtle">/</span>
            <span className="text-fg-muted">{pad(count)}</span>
          </p>
        </div>

        <p className={cn(typography.monoLabel, 'mb-5 text-fg-subtle')}>
          {t('projects.ui.swipeHint')}
        </p>

        <div data-projects-mobile-rail-wrap className="will-change-transform">
          <div
            ref={mobileRailRef}
            onScroll={handleMobileScroll}
            className="hr-track-mobile -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6"
          >
            {projects.map((project, index) => {
              const isActive = index === activeIndex;
              return (
                <article
                  key={project.id}
                  className={cn(
                    'flex w-[86vw] max-w-md shrink-0 snap-center flex-col gap-4 transition-[transform,opacity] duration-fast ease-out',
                    isActive ? 'scale-100 opacity-100' : 'scale-[0.94] opacity-70',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onOpenProject(index)}
                    aria-label={`${t('projects.ui.viewCase')}: ${project.title}`}
                    className="relative block aspect-[16/10] w-full overflow-hidden border border-line-strong bg-surface/60"
                  >
                    <div data-reel-mobile-img className="h-full w-full will-change-transform">
                      <ProjectImage
                        projectId={project.id}
                        name="desktop"
                        alt={project.altDesktop}
                        sizes="86vw"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span
                      className={cn(
                        typography.monoLabel,
                        'absolute left-3 top-3 border border-fg/20 bg-ink/80 px-2 py-0.5 text-fg',
                      )}
                    >
                      {pad(index + 1)}
                    </span>
                  </button>

                  <div className="flex flex-col gap-2 border-t border-line pt-3">
                    <p className={cn(typography.monoLabel, 'flex flex-wrap items-center gap-2 text-fg-muted')}>
                      <span>{project.category}</span>
                      <span aria-hidden="true" className="text-fg-subtle">·</span>
                      <span className="tabular-nums">{project.year}</span>
                    </p>
                    <h3 className="font-display text-2xl font-semibold tracking-[-0.03em] text-fg">
                      {project.title}
                    </h3>
                    <p className={cn(typography.bodySmall, 'text-fg-muted')}>{project.caption}</p>
                    <button
                      type="button"
                      onClick={() => onOpenProject(index)}
                      className={cn(
                        typography.monoLabel,
                        'mt-1 inline-flex min-h-target w-fit items-center gap-2 border border-primary-500 bg-primary-600/20 px-4 text-primary-200',
                      )}
                    >
                      <span>{t('projects.ui.viewCase')}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
