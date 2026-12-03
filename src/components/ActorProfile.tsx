import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  type ActorProfileData,
  type ProfileRow,
  getLanguageRows,
  getPhysicalRows,
  getSkillRows,
  getVisibleEducation,
} from '../data/actor';
import { useReducedMotion } from '../hooks/useMotionPrefs';

gsap.registerPlugin(ScrollTrigger);

interface ActorProfileProps {
  data: ActorProfileData;
}

interface ProfileGroup {
  code: string;
  title: string;
  rows: ProfileRow[];
}

export const ActorProfile: React.FC<ActorProfileProps> = ({ data }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const physicalRows = getPhysicalRows(data.physical);
  const languageRows = getLanguageRows(data.languages);
  const skillRows = getSkillRows(data.skills);
  const education = getVisibleEducation(data.education);

  const groups: ProfileGroup[] = [
    { code: '01', title: 'PHYSICAL', rows: physicalRows },
    { code: '02', title: 'LANGUAGES', rows: languageRows },
    { code: '03', title: 'SPECIAL SKILLS', rows: skillRows },
  ].filter((g) => g.rows.length > 0);

  const hasContent = groups.length > 0 || education.hasAny;

  useEffect(() => {
    if (!hasContent || reducedMotion) return;
    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>('.js-profile-reveal');
      blocks.forEach((el, idx) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            delay: Math.min(idx * 0.06, 0.24),
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [hasContent, reducedMotion]);

  if (!hasContent) return null;

  const gridColsClass =
    groups.length === 1
      ? 'lg:grid-cols-1 max-w-xl'
      : groups.length === 2
        ? 'md:grid-cols-2'
        : 'md:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      id="profile"
      ref={sectionRef}
      className="relative w-full border-t border-white/[0.06] bg-[#080808] py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        {/* Section Header */}
        <div className="js-profile-reveal mb-14 sm:mb-20">
          <p className="mb-4 text-[11px] font-medium tracking-[0.26em] text-[#B9A58A] uppercase">
            THE DETAILS.
          </p>
          <h2 className="font-display text-[clamp(2.4rem,6vw,4.75rem)] font-light leading-[0.95] tracking-[-0.025em] text-[#F5F5F5]">
            ACTOR&apos;S PROFILE
          </h2>
        </div>

        {/* 01 / PHYSICAL, 02 / LANGUAGES, 03 / SPECIAL SKILLS */}
        {groups.length > 0 && (
          <div className={`grid grid-cols-1 gap-12 sm:gap-14 lg:gap-16 ${gridColsClass}`}>
            {groups.map((group) => (
              <div
                key={group.code}
                className="js-profile-reveal border-t border-white/[0.1] pt-6"
              >
                <div className="mb-7 flex items-baseline gap-3">
                  <span className="text-[11px] font-medium tracking-[0.22em] text-[#B9A58A]">
                    {group.code}
                  </span>
                  <span className="text-[11px] tracking-[0.22em] text-[#858585]">/</span>
                  <h3 className="font-display text-xs font-medium tracking-[0.24em] text-[#F5F5F5] uppercase">
                    {group.title}
                  </h3>
                </div>

                <dl className="divide-y divide-white/[0.06]">
                  {group.rows.map((row) => (
                    <div
                      key={`${group.code}-${row.label}`}
                      className="group flex items-baseline justify-between gap-6 py-3.5 transition-colors duration-200 hover:border-white/[0.14]"
                    >
                      <dt className="shrink-0 text-xs tracking-[0.14em] text-[#858585] uppercase transition-colors duration-200 group-hover:text-[#B9A58A]">
                        {row.label}
                      </dt>
                      {row.value && (
                        <dd className="text-right text-sm font-light text-[#F5F5F5]/90 sm:text-[15px]">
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

        {/* Compact Education & Training Block (auto-hidden when empty) */}
        {education.hasAny && (
          <div
            id="education"
            className={`js-profile-reveal ${
              groups.length > 0 ? 'mt-20 border-t border-white/[0.08] pt-14 sm:mt-24 sm:pt-16' : ''
            }`}
          >
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-4">
                <p className="text-[11px] font-medium tracking-[0.26em] text-[#B9A58A] uppercase">
                  EDUCATION &amp; TRAINING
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
                          className="flex flex-col justify-between gap-2 py-5 first:pt-0 sm:flex-row sm:items-baseline sm:gap-8"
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
                        ? 'mt-8 border-t border-white/[0.06] pt-6'
                        : ''
                    }
                  >
                    <p className="mb-4 text-[10px] tracking-[0.24em] text-[#858585] uppercase">
                      Additional Training
                    </p>
                    <ul className="space-y-3">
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
      </div>
    </section>
  );
};
