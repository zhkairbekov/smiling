import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../config/portfolio';
import {
  type AboutVideoItem,
  type ActorProfileData,
  type ProfileRow,
  getLanguageRows,
  getPhysicalRows,
  getSkillRows,
  getVisibleEducation,
  normalizePublicPath,
} from '../data/actor';
import { useReducedMotion } from '../hooks/useMotionPrefs';
import { VideoModal } from './VideoModal';

gsap.registerPlugin(ScrollTrigger);

interface AboutProps {
  data: ActorProfileData;
}

interface ProfileGroup {
  code: string;
  title: string;
  rows: ProfileRow[];
}

export const About: React.FC<AboutProps> = ({ data }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const [activeVideo, setActiveVideo] = useState<AboutVideoItem | null>(null);
  const reducedMotion = useReducedMotion();

  const groups: ProfileGroup[] = [
    { code: '01', title: 'ПАРАМЕТРЫ', rows: getPhysicalRows(data.physical) },
    { code: '02', title: 'ЯЗЫКИ', rows: getLanguageRows(data.languages) },
    { code: '03', title: 'НАВЫКИ', rows: getSkillRows(data.skills) },
  ].filter((g) => g.rows.length > 0);

  const education = getVisibleEducation(data.education);
  const aboutVideos = (data.aboutVideos ?? []).filter((v) => v.src?.trim());
  const isCompactInline = groups.length === 1 && !education.hasAny;
  const hasBottomDetails =
    groups.length > 1 ||
    (groups.length === 1 && education.hasAny) ||
    (groups.length === 0 && education.hasAny) ||
    aboutVideos.length > 0;

  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      if (frameRef.current && imgRef.current) {
        gsap.fromTo(
          frameRef.current,
          { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.35 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 1.15,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: frameRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );

        gsap.fromTo(
          imgRef.current,
          { scale: 1.09 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: frameRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      if (copyRef.current) {
        gsap.fromTo(
          copyRef.current.children,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: copyRef.current,
              start: 'top 80%',
              once: true,
            },
          }
        );
      }

      if (detailsRef.current) {
        const blocks = gsap.utils.toArray<HTMLElement>(
          '.js-about-detail-reveal',
          detailsRef.current
        );
        blocks.forEach((el, idx) => {
          gsap.fromTo(
            el,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              delay: Math.min(idx * 0.06, 0.2),
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, hasBottomDetails]);

  const gridColsClass =
    groups.length === 1
      ? 'lg:grid-cols-1 max-w-xl'
      : groups.length === 2
        ? 'md:grid-cols-2'
        : 'md:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full bg-[#080808] py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Dominant Portrait */}
          <div className="lg:col-span-6 xl:col-span-6">
            <div
              ref={frameRef}
              className="relative aspect-[3/4] w-full overflow-hidden bg-[#111111]"
            >
              <img
                ref={imgRef}
                src={PORTFOLIO_CONFIG.about.image}
                alt={PORTFOLIO_CONFIG.about.alt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-[50%_20%] will-change-transform"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/[0.06]"
              />
            </div>
          </div>

          {/* Poised Editorial Copy + Compact Inline Specs when only 1 group is populated */}
          <div
            ref={copyRef}
            className="flex flex-col justify-center lg:col-span-6 lg:pl-8 xl:col-span-5 xl:col-start-8"
          >
            <p className="mb-5 text-[11px] font-medium tracking-[0.26em] text-[#B9A58A] uppercase">
              {PORTFOLIO_CONFIG.actor.tagline}
            </p>

            <h2 className="font-display text-[clamp(2.5rem,6vw,4.75rem)] font-light leading-[0.95] tracking-[-0.025em] text-[#F5F5F5]">
              {PORTFOLIO_CONFIG.about.title}
            </h2>

            <p className="mt-7 max-w-md text-lg font-light leading-[1.68] text-[#F5F5F5]/82 sm:mt-9 sm:text-xl">
              «{PORTFOLIO_CONFIG.actor.quote}»
            </p>

            {isCompactInline && (
              <div className="mt-10 max-w-md border-t border-white/[0.08] pt-6 sm:mt-12">
                <div className="mb-4 flex items-baseline gap-2.5">
                  <span className="text-[10px] font-medium tracking-[0.22em] text-[#B9A58A]">
                    {groups[0].code}
                  </span>
                  <span className="text-[10px] tracking-[0.22em] text-[#858585]">/</span>
                  <h3 className="font-display text-[11px] font-medium tracking-[0.24em] text-[#F5F5F5]/90 uppercase">
                    {groups[0].title}
                  </h3>
                </div>
                <dl className="divide-y divide-white/[0.06]">
                  {groups[0].rows.map((row) => (
                    <div
                      key={row.label}
                      className="group flex items-baseline justify-between gap-6 py-3"
                    >
                      <dt className="shrink-0 text-xs tracking-[0.14em] text-[#858585] uppercase transition-colors duration-200 group-hover:text-[#B9A58A]">
                        {row.label}
                      </dt>
                      {row.value && (
                        <dd className="text-right text-sm font-light text-[#F5F5F5]/90">
                          {row.value}
                        </dd>
                      )}
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* Integrated Casting Profile & Education inside About (no extra standalone section) */}
        {hasBottomDetails && (
          <div
            ref={detailsRef}
            className="mt-16 border-t border-white/[0.08] pt-14 sm:mt-24 sm:pt-16"
          >
            {groups.length > 0 && (
              <div
                className={`grid grid-cols-1 gap-12 sm:gap-14 lg:gap-16 ${gridColsClass}`}
              >
                {groups.map((group) => (
                  <div key={group.code} className="js-about-detail-reveal">
                    <div className="mb-6 flex items-baseline gap-3">
                      <span className="text-[11px] font-medium tracking-[0.22em] text-[#B9A58A]">
                        {group.code}
                      </span>
                      <span className="text-[11px] tracking-[0.22em] text-[#858585]">
                        /
                      </span>
                      <h3 className="font-display text-xs font-medium tracking-[0.24em] text-[#F5F5F5] uppercase">
                        {group.title}
                      </h3>
                    </div>

                    <dl className="divide-y divide-white/[0.06] border-t border-white/[0.08]">
                      {group.rows.map((row) => (
                        <div
                          key={`${group.code}-${row.label}`}
                          className="group flex items-baseline justify-between gap-6 py-3.5"
                        >
                          <dt className="shrink-0 text-xs tracking-[0.14em] text-[#858585] uppercase transition-colors duration-200 group-hover:text-[#B9A58A]">
                            {row.label}
                          </dt>
                          {row.value && (
                            <dd className="text-right text-sm font-light leading-relaxed text-[#F5F5F5]/90 sm:text-[15px]">
                              {row.value}
                            </dd>
                          )}
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            )}

            {education.hasAny && (
              <div
                className={`js-about-detail-reveal ${
                  groups.length > 0
                    ? 'mt-16 border-t border-white/[0.08] pt-12 sm:mt-20 sm:pt-14'
                    : ''
                }`}
              >
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14">
                  <div className="lg:col-span-4">
                    <p className="text-[11px] font-medium tracking-[0.26em] text-[#B9A58A] uppercase">
                      ОБРАЗОВАНИЕ И ПОДГОТОВКА
                    </p>
                  </div>

                  <div className="lg:col-span-8">
                    {education.entries.length > 0 && (
                      <div className="divide-y divide-white/[0.07]">
                        {education.entries.map((entry) => {
                          const primaryTitle =
                            entry.institution || entry.actingSchool || entry.course;
                          const secondaryParts = [
                            entry.institution && entry.actingSchool
                              ? entry.actingSchool
                              : undefined,
                            entry.institution || entry.actingSchool
                              ? entry.course
                              : undefined,
                            entry.specialization,
                          ].filter(Boolean);

                          return (
                            <div
                              key={entry.id}
                              className="flex flex-col justify-between gap-2 py-4 first:pt-0 sm:flex-row sm:items-baseline sm:gap-8"
                            >
                              <div>
                                {primaryTitle && (
                                  <h4 className="font-display text-lg font-light tracking-[-0.01em] text-[#F5F5F5] sm:text-xl">
                                    {primaryTitle}
                                  </h4>
                                )}
                                {secondaryParts.length > 0 && (
                                  <p className="mt-1 text-sm font-light text-[#858585]">
                                    {secondaryParts.join(' — ')}
                                  </p>
                                )}
                              </div>

                              {entry.year && (
                                <span className="shrink-0 text-xs tracking-[0.2em] text-[#B9A58A]">
                                  {entry.year}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {education.additionalTraining.length > 0 && (
                      <div
                        className={
                          education.entries.length > 0
                            ? 'mt-6 border-t border-white/[0.06] pt-6'
                            : ''
                        }
                      >
                        <p className="mb-3 text-[10px] tracking-[0.24em] text-[#858585] uppercase">
                          Дополнительное обучение
                        </p>
                        <ul className="space-y-2.5">
                          {education.additionalTraining.map((item) => (
                            <li
                              key={item.id}
                              className="flex flex-col justify-between gap-1 text-sm font-light text-[#F5F5F5]/85 sm:flex-row sm:items-baseline sm:gap-6"
                            >
                              <span>
                                {item.title}
                                {item.institution && (
                                  <span className="text-[#858585]">
                                    {' '}
                                    — {item.institution}
                                  </span>
                                )}
                              </span>
                              {item.year && (
                                <span className="shrink-0 text-xs tracking-[0.18em] text-[#858585]">
                                  {item.year}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            {aboutVideos.length > 0 && (
              <div
                className={`js-about-detail-reveal ${
                  groups.length > 0 || education.hasAny
                    ? 'mt-16 border-t border-white/[0.08] pt-12 sm:mt-20 sm:pt-14'
                    : ''
                }`}
              >
                <div className="mb-8 flex items-baseline justify-between gap-4">
                  <p className="text-[11px] font-medium tracking-[0.26em] text-[#B9A58A] uppercase">
                    ВИДЕОВИЗИТКИ
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-10">
                  {aboutVideos.map((vid) => {
                    const posterSrc = normalizePublicPath(vid.poster);
                    return (
                      <button
                        key={vid.id}
                        type="button"
                        onClick={() => setActiveVideo(vid)}
                        data-cursor="ВИДЕО"
                        aria-label={`Смотреть: ${vid.title}`}
                        className="group relative block w-full text-left focus-visible:outline-[#B9A58A]"
                      >
                        <div className="relative aspect-video w-full overflow-hidden bg-[#111111] ring-1 ring-inset ring-white/[0.08]">
                          {posterSrc ? (
                            <img
                              src={posterSrc}
                              alt={vid.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="h-full w-full bg-[#111111]" />
                          )}

                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#080808]/70 via-[#080808]/20 to-transparent transition-opacity duration-300 group-hover:opacity-80"
                          />

                          <span className="absolute inset-0 flex items-center justify-center">
                            <span className="btn-tactile flex h-14 w-14 items-center justify-center rounded-full border border-[#B9A58A]/80 bg-[#080808]/65 text-[#F5F5F5] backdrop-blur-md transition-[background-color,color,transform] duration-300 group-hover:scale-105 group-hover:bg-[#B9A58A] group-hover:text-[#080808] sm:h-16 sm:w-16">
                              <Play className="ml-0.5 h-5 w-5 fill-current" />
                            </span>
                          </span>

                          {vid.duration && (
                            <span className="absolute right-4 bottom-3.5 text-[11px] tracking-[0.18em] text-[#F5F5F5]/85 tabular-nums">
                              {vid.duration}
                            </span>
                          )}
                        </div>

                        <div className="mt-3.5 flex items-baseline justify-between gap-4">
                          <span className="font-display text-lg font-light tracking-[-0.01em] text-[#F5F5F5] transition-colors duration-200 group-hover:text-[#B9A58A]">
                            {vid.title}
                          </span>
                          <span className="text-[10px] tracking-[0.22em] text-[#858585] uppercase transition-colors duration-200 group-hover:text-[#F5F5F5]">
                            Смотреть
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {activeVideo && (
        <VideoModal
          isOpen
          src={normalizePublicPath(activeVideo.src) ?? activeVideo.src}
          title={activeVideo.title}
          subtitle={activeVideo.subtitle}
          poster={normalizePublicPath(activeVideo.poster)}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </section>
  );
};
