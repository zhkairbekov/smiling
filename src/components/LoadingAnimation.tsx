import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { PORTFOLIO_CONFIG } from '../config/portfolio';
import { useReducedMotion } from '../hooks/useMotionPrefs';

interface LoadingAnimationProps {
  onComplete: () => void;
}

export const LoadingAnimation: React.FC<LoadingAnimationProps> = ({
  onComplete,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [hidden, setHidden] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setHidden(true);
        },
      });

      // Crisp ~1.45s choreographed intro
      tl.fromTo(
        nameRef.current,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.52,
          ease: 'power3.out',
        }
      )
        .fromTo(
          lineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.4,
            ease: 'power3.inOut',
          },
          '-=0.28'
        )
        .to(nameRef.current, {
          yPercent: -25,
          opacity: 0,
          duration: 0.32,
          delay: 0.16,
          ease: 'power2.in',
        })
        .to(
          lineRef.current,
          {
            scaleX: 0,
            transformOrigin: 'right center',
            duration: 0.28,
            ease: 'power2.in',
          },
          '<'
        )
        .add(() => {
          onComplete();
        }, '-=0.16')
        .to(overlayRef.current, {
          yPercent: -100,
          duration: 0.56,
          ease: 'power4.inOut',
        });
    }, overlayRef);

    return () => ctx.revert();
  }, [onComplete, reducedMotion]);

  if (hidden) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#080808] px-6"
    >
      <div className="overflow-hidden">
        <span
          ref={nameRef}
          className="block font-display text-[clamp(2.4rem,9vw,5.8rem)] font-light tracking-[0.22em] text-[#F5F5F5] uppercase"
        >
          {PORTFOLIO_CONFIG.actor.nameDisplay}
        </span>
      </div>
      <div
        ref={lineRef}
        className="mt-4 h-[1px] w-24 origin-left bg-[#B9A58A]/70 sm:w-36"
      />
    </div>
  );
};
