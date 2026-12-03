import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO_CONFIG } from '../config/portfolio';
import { useReducedMotion } from '../hooks/useMotionPrefs';

gsap.registerPlugin(ScrollTrigger);

export const About: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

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
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full bg-[#080808] py-24 sm:py-32 lg:py-44"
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

          {/* Poised Editorial Copy */}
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
          </div>
        </div>
      </div>
    </section>
  );
};
