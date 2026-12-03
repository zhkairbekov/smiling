import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Film, Play } from 'lucide-react';
import {
  type ActorWork,
  WORK_FORMAT_LABELS,
  getVisibleWorks,
  normalizePublicPath,
  resolveWorkVideo,
} from '../data/actor';
import { useReducedMotion } from '../hooks/useMotionPrefs';
import { VideoModal } from './VideoModal';

gsap.registerPlugin(ScrollTrigger);

interface SelectedWorksProps {
  works: ActorWork[];
}

interface ActiveModalVideo {
  src: string;
  title: string;
  subtitle?: string;
  poster?: string;
}

export const SelectedWorks: React.FC<SelectedWorksProps> = ({ works }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [failedMedia, setFailedMedia] = useState<Record<string, boolean>>({});
  const [activeVideo, setActiveVideo] = useState<ActiveModalVideo | null>(null);
  const reducedMotion = useReducedMotion();

  const visibleWorks = getVisibleWorks(works);

  useEffect(() => {
    if (visibleWorks.length === 0 || reducedMotion) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.js-work-reveal');
      items.forEach((el, idx) => {
        gsap.fromTo(
          el,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            delay: Math.min(idx * 0.05, 0.15),
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 96%',
              once: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [visibleWorks.length, reducedMotion]);

  if (visibleWorks.length === 0) return null;

  return (
    <>
      <section
        id="works"
        ref={sectionRef}
        className="relative w-full border-t border-white/[0.06] bg-[#080808] py-24 sm:py-32 lg:py-40"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <div className="js-work-reveal mb-14 sm:mb-20">
            <p className="mb-4 text-[11px] font-medium tracking-[0.26em] text-[#B9A58A] uppercase">
              КИНО / СЕРИАЛЫ / ТЕАТР / РЕКЛАМА
            </p>
            <h2 className="font-display text-[clamp(2.4rem,6vw,4.75rem)] font-light leading-[0.95] tracking-[-0.025em] text-[#F5F5F5]">
              ИЗБРАННЫЕ РАБОТЫ
            </h2>
          </div>

          {/* Cinema Credits List */}
          <div className="border-t border-white/[0.08]">
            {visibleWorks.map((work) => {
              const rawPreview = work.poster || work.still;
              const previewMedia = normalizePublicPath(rawPreview);
              const showPreview = Boolean(previewMedia && !failedMedia[work.id]);
              const { localVideoSrc, externalVideoUrl } = resolveWorkVideo(work);
              const hasExtra = Boolean(
                work.description ||
                  showPreview ||
                  localVideoSrc ||
                  externalVideoUrl ||
                  work.projectUrl
              );
              const isExpanded = expandedId === work.id;
              const isDimmed = hoveredId !== null && hoveredId !== work.id;
              const formatLabel = WORK_FORMAT_LABELS[work.format] ?? work.format;

              const openLocalVideo = () => {
                if (!localVideoSrc) return;
                setActiveVideo({
                  src: localVideoSrc,
                  title: work.title,
                  subtitle: `${work.year} · ${formatLabel} · ${work.role}`,
                  poster: showPreview ? previewMedia : undefined,
                });
              };

              return (
                <article
                  key={work.id}
                  onMouseEnter={() => setHoveredId(work.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`js-work-reveal relative border-b border-white/[0.08] transition-opacity duration-300 ${
                    isDimmed ? 'md:opacity-55' : 'opacity-100'
                  }`}
                >
                  <div
                    onClick={() => {
                      if (hasExtra) {
                        setExpandedId((prev) => (prev === work.id ? null : work.id));
                      }
                    }}
                    role={hasExtra ? 'button' : undefined}
                    tabIndex={hasExtra ? 0 : undefined}
                    aria-expanded={hasExtra ? isExpanded : undefined}
                    onKeyDown={(e) => {
                      if (hasExtra && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        setExpandedId((prev) => (prev === work.id ? null : work.id));
                      }
                    }}
                    data-cursor={hasExtra ? 'ДЕТАЛИ' : undefined}
                    className={`group grid grid-cols-1 gap-4 py-7 transition-[background-color] duration-300 sm:py-9 lg:grid-cols-12 lg:items-baseline lg:gap-8 ${
                      hasExtra ? 'cursor-pointer' : ''
                    }`}
                  >
                    {/* Year + Title + Mobile Expand Arrow */}
                    <div className="flex items-start justify-between gap-4 lg:col-span-6">
                      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-6">
                        <span className="shrink-0 text-xs font-medium tracking-[0.22em] text-[#B9A58A]">
                          {work.year}
                        </span>
                        <h3 className="font-display text-2xl font-light tracking-[-0.015em] text-[#F5F5F5] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1.5 sm:text-3xl">
                          {work.title}
                        </h3>
                      </div>

                      {hasExtra && (
                        <ArrowUpRight
                          aria-hidden="true"
                          className={`mt-1 h-4 w-4 shrink-0 text-[#858585] transition-[transform,color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] lg:hidden ${
                            isExpanded ? 'rotate-90 text-[#B9A58A]' : ''
                          }`}
                        />
                      )}
                    </div>

                    {/* Role / Format / Director */}
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:col-span-5">
                      <div>
                        <span className="block text-[10px] tracking-[0.22em] text-[#858585] uppercase">
                          Роль
                        </span>
                        <span className="mt-1 block text-sm font-light text-[#F5F5F5]/90">
                          {work.role}
                        </span>
                      </div>

                      <div>
                        <span className="block text-[10px] tracking-[0.22em] text-[#858585] uppercase">
                          Формат
                        </span>
                        <span className="mt-1 block text-sm font-light text-[#F5F5F5]/85">
                          {formatLabel}
                        </span>
                      </div>

                      {work.director && (
                        <div className="col-span-2 sm:col-span-1">
                          <span className="block text-[10px] tracking-[0.22em] text-[#858585] uppercase">
                            Режиссёр
                          </span>
                          <span className="mt-1 block text-sm font-light text-[#F5F5F5]/85">
                            {work.director}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Subtle Action Indicator */}
                    <div className="hidden items-center justify-end lg:col-span-1 lg:flex">
                      {hasExtra && (
                        <ArrowUpRight
                          className={`h-4 w-4 text-[#858585] transition-[transform,color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:text-[#B9A58A] ${
                            isExpanded
                              ? 'rotate-90 text-[#B9A58A]'
                              : 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                          }`}
                        />
                      )}
                    </div>
                  </div>

                  {/* Expandable Project Details */}
                  {hasExtra && isExpanded && (
                    <div className="modal-panel grid grid-cols-1 gap-6 pb-8 pt-1 lg:grid-cols-12 lg:gap-8">
                      <div className="lg:col-span-6 lg:pl-[4.75rem]">
                        {work.description && (
                          <p className="max-w-xl text-sm font-light leading-[1.7] text-[#F5F5F5]/75 sm:text-[15px]">
                            {work.description}
                          </p>
                        )}

                        {(localVideoSrc || externalVideoUrl || work.projectUrl) && (
                          <div className="mt-5 flex flex-wrap items-center gap-6">
                            {/* Local video file -> Custom modal player */}
                            {localVideoSrc && (
                              <button
                                type="button"
                                onClick={openLocalVideo}
                                data-cursor="ВИДЕО"
                                className="btn-tactile inline-flex items-center gap-2.5 border border-[#B9A58A]/60 bg-[#B9A58A]/10 px-4 py-2.5 text-xs tracking-[0.18em] text-[#B9A58A] uppercase transition-colors hover:bg-[#B9A58A] hover:text-[#080808]"
                              >
                                <Play className="h-3.5 w-3.5 fill-current" />
                                <span>Смотреть видео</span>
                              </button>
                            )}

                            {/* External link -> Opens in new tab */}
                            {externalVideoUrl && (
                              <a
                                href={externalVideoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-cursor="ОТКРЫТЬ"
                                className="link-editorial text-xs tracking-[0.18em] text-[#B9A58A] uppercase"
                              >
                                <Film className="mr-2 h-3.5 w-3.5" />
                                <span>Смотреть видео</span>
                                <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                              </a>
                            )}

                            {work.projectUrl && (
                              <a
                                href={work.projectUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="link-editorial text-xs tracking-[0.18em] text-[#F5F5F5]/80 uppercase hover:text-[#B9A58A]"
                              >
                                <span>О проекте</span>
                                <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      {showPreview && previewMedia && (
                        <div className="lg:col-span-4 lg:col-start-9">
                          {localVideoSrc ? (
                            <button
                              type="button"
                              onClick={openLocalVideo}
                              data-cursor="ВИДЕО"
                              aria-label={`Воспроизвести видео — ${work.title}`}
                              className="group relative block w-full overflow-hidden bg-[#111111] ring-1 ring-inset ring-white/[0.08]"
                            >
                              <img
                                src={previewMedia}
                                alt={`${work.title} — кадр`}
                                loading="lazy"
                                decoding="async"
                                onError={() =>
                                  setFailedMedia((prev) => ({
                                    ...prev,
                                    [work.id]: true,
                                  }))
                                }
                                className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03]"
                              />
                              <span className="absolute inset-0 flex items-center justify-center bg-[#080808]/35 transition-colors group-hover:bg-[#080808]/20">
                                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#B9A58A]/80 bg-[#080808]/65 text-[#F5F5F5] backdrop-blur-sm transition-colors group-hover:bg-[#B9A58A] group-hover:text-[#080808]">
                                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                                </span>
                              </span>
                            </button>
                          ) : (
                            <div className="overflow-hidden bg-[#111111] ring-1 ring-inset ring-white/[0.08]">
                              <img
                                src={previewMedia}
                                alt={`${work.title} — кадр`}
                                loading="lazy"
                                decoding="async"
                                onError={() =>
                                  setFailedMedia((prev) => ({
                                    ...prev,
                                    [work.id]: true,
                                  }))
                                }
                                className="aspect-[16/10] w-full object-cover"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {activeVideo && (
        <VideoModal
          isOpen
          src={activeVideo.src}
          title={activeVideo.title}
          subtitle={activeVideo.subtitle}
          poster={activeVideo.poster}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </>
  );
};
