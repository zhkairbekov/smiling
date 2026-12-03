import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, ExternalLink } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../config/portfolio';
import { Magnetic } from './Magnetic';
import { VideoModal } from './VideoModal';
import { useReducedMotion } from '../hooks/useMotionPrefs';

gsap.registerPlugin(ScrollTrigger);

interface ShowreelProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export const Showreel: React.FC<ShowreelProps> = ({
  isOpen,
  onOpen,
  onClose,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      if (headingRef.current) {
        gsap.fromTo(
          headingRef.current,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headingRef.current,
              start: 'top 84%',
              once: true,
            },
          }
        );
      }

      if (stageRef.current) {
        gsap.fromTo(
          stageRef.current,
          { y: 30, opacity: 0.25, scale: 0.985 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: stageRef.current,
              start: 'top 84%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <>
      <section
        id="showreel"
        ref={sectionRef}
        className="relative w-full bg-[#111111] py-24 sm:py-32 lg:py-40"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <div
            ref={headingRef}
            className="mb-10 flex flex-col justify-between gap-4 sm:mb-14 sm:flex-row sm:items-end"
          >
            <h2 className="font-display text-[clamp(2.5rem,6vw,5rem)] font-light leading-[0.95] tracking-[-0.025em] text-[#F5F5F5]">
              {PORTFOLIO_CONFIG.showreel.title}
            </h2>

            <a
              href={PORTFOLIO_CONFIG.showreel.directUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-editorial self-start text-xs tracking-[0.18em] text-[#858585] uppercase transition-colors duration-200 hover:text-[#B9A58A] sm:self-end"
            >
              <span>Оригинал на Диске</span>
              <ExternalLink className="ml-2 h-3.5 w-3.5" />
            </a>
          </div>

          {/* Cinematic 16:9 Showreel Trigger */}
          <button
            ref={stageRef}
            type="button"
            onClick={onOpen}
            data-cursor="ВИДЕО"
            aria-label="Смотреть шоурил Алмата"
            className="group relative block aspect-video w-full overflow-hidden bg-[#080808] text-left focus-visible:outline-[#B9A58A]"
          >
            <img
              src={PORTFOLIO_CONFIG.showreel.poster}
              alt={PORTFOLIO_CONFIG.showreel.posterAlt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03]"
            />

            {/* Dark cinematic veil */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#080808]/80 via-[#080808]/30 to-[#080808]/25 transition-opacity duration-500 group-hover:opacity-80"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/[0.08]"
            />

            {/* Sculptural Play Control — proportional across mobile and desktop */}
            <div className="absolute inset-0 flex items-center justify-center">
              <Magnetic strength={0.26}>
                <span className="btn-tactile relative flex h-14 w-14 items-center justify-center rounded-full border border-[#B9A58A]/75 bg-[#080808]/60 text-[#F5F5F5] backdrop-blur-md transition-[background-color,border-color,transform] duration-300 group-hover:scale-105 group-hover:border-[#B9A58A] group-hover:bg-[#B9A58A] group-hover:text-[#080808] sm:h-20 sm:w-20 lg:h-24 lg:w-24">
                  <Play className="ml-0.5 h-5 w-5 fill-current sm:ml-1 sm:h-6 sm:w-6 lg:h-7 lg:w-7" />
                </span>
              </Magnetic>
            </div>

            {/* Quiet bottom caption inside frame on sm+ only so mobile poster stays uncluttered */}
            <div className="hidden sm:flex absolute inset-x-0 bottom-0 items-center justify-between px-8 py-6">
              <span className="text-[11px] font-medium tracking-[0.24em] text-[#F5F5F5]/85 uppercase">
                {PORTFOLIO_CONFIG.showreel.subtitle}
              </span>
              <span className="text-[11px] tracking-[0.2em] text-[#B9A58A] uppercase">
                Смотреть шоурил
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Local Showreel in unified YouTube-style VideoModal */}
      {isOpen && (
        <VideoModal
          isOpen={isOpen}
          src={PORTFOLIO_CONFIG.showreel.videoSrc}
          title={`${PORTFOLIO_CONFIG.actor.nameLatin} — ШОУРИЛ`}
          subtitle={PORTFOLIO_CONFIG.showreel.subtitle}
          poster={PORTFOLIO_CONFIG.showreel.poster}
          onClose={onClose}
        />
      )}
    </>
  );
};
