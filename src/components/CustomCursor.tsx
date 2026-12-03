import React, { useEffect, useRef, useState } from 'react';
import {
  useDesktopViewport,
  useFinePointer,
  useReducedMotion,
} from '../hooks/useMotionPrefs';

export const CustomCursor: React.FC = () => {
  const finePointer = useFinePointer();
  const isDesktop = useDesktopViewport();
  const reducedMotion = useReducedMotion();
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  const enabled = finePointer && isDesktop && !reducedMotion;

  useEffect(() => {
    if (!enabled) return;

    const pos = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    let rafId = 0;
    let isShown = false;

    const onMouseMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      const target = e.target as HTMLElement | null;
      const inNativeArea = Boolean(target?.closest('[data-native-cursor="true"]'));
      if (inNativeArea) {
        if (isShown) {
          isShown = false;
          setVisible(false);
          setLabel(null);
        }
        return;
      }

      if (!isShown) {
        ring.x = pos.x;
        ring.y = pos.y;
        isShown = true;
        setVisible(true);
      }

      const cursorEl = target?.closest<HTMLElement>('[data-cursor]');
      const nextLabel = cursorEl?.getAttribute('data-cursor') ?? null;
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const onMouseLeave = () => {
      isShown = false;
      setVisible(false);
      setLabel(null);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    const loop = () => {
      ring.x += (pos.x - ring.x) * 0.16;
      ring.y += (pos.y - ring.y) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[95] flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] will-change-transform ${
          !visible ? 'opacity-0' : 'opacity-100'
        } ${
          label
            ? 'h-16 w-16 border-[#B9A58A] bg-[#080808]/85 backdrop-blur-sm'
            : 'h-8 w-8 border-[#F5F5F5]/30 bg-transparent'
        }`}
      >
        {label && (
          <span className="text-[9px] font-medium tracking-[0.22em] text-[#F5F5F5] uppercase">
            {label}
          </span>
        )}
      </div>

      <div
        ref={dotRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[95] h-1.5 w-1.5 rounded-full bg-[#B9A58A] transition-opacity duration-200 will-change-transform ${
          !visible || label ? 'opacity-0' : 'opacity-100'
        }`}
      />
    </>
  );
};
