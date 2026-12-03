import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../config/portfolio';
import { HeroScene } from './HeroScene';
import { Magnetic } from './Magnetic';
import { useReducedMotion } from '../hooks/useMotionPrefs';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  introDone: boolean;
  onWatchShowreel: () => void;
  onScrollToSection: (href: string) => void;
}

export const Hero: React.FC<HeroProps> = ({
  introDone,
  onWatchShowreel,
  onScrollToSection,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const metaRef = useRef<HTMLParagraphElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!introDone || reducedMotion) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        portraitWrapRef.current,
        { opacity: 0.35, scale: 1.04 },
        { opacity: 1, scale: 1, duration: 1.0 }
      )
        .fromTo(
          titleRef.current,
          { yPercent: 18, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.8 },
          '-=0.72'
        )
        .fromTo(
          metaRef.current,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6 },
          '-=0.58'
        )
        .fromTo(
          actionsRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6 },
          '-=0.48'
        )
        .fromTo(
          scrollCueRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.5 },
          '-=0.3'
        );

      if (sectionRef.current && portraitWrapRef.current) {
        gsap.to(portraitWrapRef.current, {
          yPercent: 6,
          scale: 1.03,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [introDone, reducedMotion]);

  const handleScrollToContact = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onScrollToSection('#contact');
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full items-end overflow-hidden bg-[#080808] pt-24 pb-8 pb-safe sm:pb-14 lg:pb-16"
    >
      {/* 3D / Editorial Portrait Stage — locked to portrait proportion on desktop so short screens never crop the face */}
      <div
        ref={portraitWrapRef}
        className="pointer-events-none absolute inset-x-0 top-0 bottom-[18%] sm:bottom-[10%] lg:inset-x-auto lg:top-[3%] lg:bottom-[3%] lg:right-[6%] lg:aspect-[2/3] lg:h-[94svh] lg:max-w-[54vw] xl:right-[9%]"
      >
        <HeroScene
          imageSrc={PORTFOLIO_CONFIG.hero.image}
          imageAlt={PORTFOLIO_CONFIG.hero.alt}
        />
      </div>

      {/* Legibility scrims merging portrait effortlessly into #080808 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#080808]/75 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#080808] via-[#080808]/75 to-transparent lg:h-[28%] lg:via-[#080808]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-[44%] bg-gradient-to-r from-[#080808] via-[#080808]/72 to-transparent lg:block"
      />

      {/* Foreground Editorial Typography & Actions */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col justify-end px-6 sm:px-10 lg:px-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="w-full max-w-3xl">
            <p
              ref={metaRef}
              className="mb-3 text-[11px] font-medium tracking-[0.28em] text-[#B9A58A] uppercase sm:mb-4"
            >
              {PORTFOLIO_CONFIG.actor.role}
            </p>

            <h1
              ref={titleRef}
              className="font-display text-[clamp(3.6rem,15vw,10.5rem)] font-light leading-[0.88] tracking-[-0.03em] text-[#F5F5F5]"
            >
              {PORTFOLIO_CONFIG.actor.nameDisplay}
            </h1>

            {/* Mobile: clean balanced 2-column action bar; Desktop: natural magnetic pair */}
            <div
              ref={actionsRef}
              className="mt-7 grid w-full grid-cols-[1.35fr_1fr] gap-3 sm:mt-9 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-5"
            >
              <Magnetic className="w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onWatchShowreel}
                  data-cursor="PLAY"
                  className="btn-tactile group inline-flex w-full items-center justify-center gap-2.5 bg-[#F5F5F5] px-4 py-3.5 text-[11px] font-medium tracking-[0.16em] text-[#080808] uppercase hover:bg-[#B9A58A] focus-visible:outline-[#B9A58A] sm:w-auto sm:gap-3 sm:px-7 sm:py-4 sm:text-xs sm:tracking-[0.18em]"
                >
                  <Play className="h-3.5 w-3.5 shrink-0 fill-current transition-transform duration-300 group-hover:scale-110" />
                  <span className="whitespace-nowrap">WATCH SHOWREEL</span>
                </button>
              </Magnetic>

              <Magnetic className="w-full sm:w-auto">
                <a
                  href="#contact"
                  onClick={handleScrollToContact}
                  data-cursor="OPEN"
                  className="btn-tactile inline-flex w-full items-center justify-center border border-[#F5F5F5]/22 bg-[#080808]/50 px-4 py-3.5 text-[11px] font-medium tracking-[0.16em] text-[#F5F5F5] uppercase backdrop-blur-sm hover:border-[#B9A58A] hover:text-[#B9A58A] sm:w-auto sm:px-7 sm:py-4 sm:text-xs sm:tracking-[0.18em]"
                >
                  CONTACT
                </a>
              </Magnetic>
            </div>
          </div>

          {/* Quiet Desktop Scroll Cue */}
          <div
            ref={scrollCueRef}
            className="hidden flex-col items-end gap-3 text-[11px] tracking-[0.22em] text-[#858585] uppercase lg:flex"
          >
            <span>Scroll</span>
            <span className="relative block h-11 w-[1px] overflow-hidden bg-white/15">
              <span className="scroll-drop block h-4 w-full bg-[#B9A58A]" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
