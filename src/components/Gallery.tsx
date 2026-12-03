import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { PORTFOLIO_CONFIG, type GalleryPhoto } from '../config/portfolio';
import { useReducedMotion } from '../hooks/useMotionPrefs';

gsap.registerPlugin(ScrollTrigger);

interface EditorialSlot {
  photoIndex: number;
  className: string;
  aspectClass: string;
}

// Asymmetric editorial layout: varied sizes, vertical offsets, deliberate negative space
const EDITORIAL_SLOTS: EditorialSlot[] = [
  // Band 1 — Dramatic 3/4 + Full-body offset
  {
    photoIndex: 0,
    className: 'md:col-span-7',
    aspectClass: 'aspect-[3/4]',
  },
  {
    photoIndex: 1,
    className: 'md:col-span-5 md:mt-24 lg:mt-32',
    aspectClass: 'aspect-[9/16]',
  },
  // Band 2 — Emotional triad (Smile, Sculptural Profile, Clean-shaven)
  {
    photoIndex: 2,
    className: 'md:col-span-4',
    aspectClass: 'aspect-[3/4]',
  },
  {
    photoIndex: 3,
    className: 'md:col-span-4 md:mt-16 lg:mt-24',
    aspectClass: 'aspect-[3/4]',
  },
  {
    photoIndex: 4,
    className: 'md:col-span-4 md:mt-6 lg:mt-8',
    aspectClass: 'aspect-[3/4]',
  },
  // Band 3 — Contrast duo (Bright laugh + Dominant brooding stare)
  {
    photoIndex: 6,
    className: 'md:col-span-5 md:mt-20 lg:mt-28',
    aspectClass: 'aspect-[3/4]',
  },
  {
    photoIndex: 5,
    className: 'md:col-span-7',
    aspectClass: 'aspect-[4/5]',
  },
  // Band 4 — Closing sequence (Thoughtful 3/4 + Full-body front + Clean-shaven 3/4)
  {
    photoIndex: 7,
    className: 'md:col-span-4 md:mt-10',
    aspectClass: 'aspect-[3/4]',
  },
  {
    photoIndex: 8,
    className: 'md:col-span-4',
    aspectClass: 'aspect-[9/16]',
  },
  {
    photoIndex: 9,
    className: 'md:col-span-4 md:mt-20 lg:mt-28',
    aspectClass: 'aspect-[3/4]',
  },
];

export const Gallery: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();

  const photos: GalleryPhoto[] = PORTFOLIO_CONFIG.gallery.photos;

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setActiveIndex((idx) =>
      idx === null ? null : (idx - 1 + photos.length) % photos.length
    );
  }, [photos.length]);

  const showNext = useCallback(() => {
    setActiveIndex((idx) =>
      idx === null ? null : (idx + 1) % photos.length
    );
  }, [photos.length]);

  // Scroll-triggered reveals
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

      const items = gsap.utils.toArray<HTMLElement>('.js-gallery-reveal');
      items.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.95,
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
  }, [reducedMotion]);

  // Lightbox keyboard & scroll lock
  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') showPrev();
      else if (e.key === 'ArrowRight') showNext();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      <section
        id="gallery"
        ref={sectionRef}
        className="relative w-full bg-[#080808] py-24 sm:py-32 lg:py-44"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <div
            ref={headingRef}
            className="mb-14 sm:mb-20"
          >
            <h2 className="font-display text-[clamp(2.5rem,6vw,5rem)] font-light leading-[0.95] tracking-[-0.025em] text-[#F5F5F5]">
              {PORTFOLIO_CONFIG.gallery.title}
            </h2>
          </div>

          {/* Asymmetric Editorial Grid */}
          <div className="grid grid-cols-1 gap-8 sm:gap-10 md:grid-cols-12 md:gap-x-8 md:gap-y-16 lg:gap-x-12 lg:gap-y-24">
            {EDITORIAL_SLOTS.map((slot) => {
              const photo = photos[slot.photoIndex];
              if (!photo) return null;
              const isFailed = failedIds[photo.id];

              return (
                <div
                  key={photo.id}
                  className={`js-gallery-reveal ${slot.className}`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(slot.photoIndex)}
                    data-cursor="ОТКРЫТЬ"
                    aria-label={`Открыть портрет ${photo.id}: ${photo.alt}`}
                    className={`gallery-item group relative block w-full overflow-hidden bg-[#111111] text-left focus-visible:outline-[#B9A58A] ${slot.aspectClass}`}
                  >
                    {isFailed ? (
                      <div className="flex h-full w-full items-center justify-center text-xs tracking-[0.18em] text-[#858585] uppercase">
                        Изображение недоступно
                      </div>
                    ) : (
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        width={photo.width}
                        height={photo.height}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setFailedIds((prev) => ({ ...prev, [photo.id]: true }))
                        }
                        style={{ objectPosition: photo.focal ?? '50% 20%' }}
                        className="gallery-img h-full w-full object-cover"
                      />
                    )}

                    {/* Subtle hover sheen & quiet index — strictly fine-pointer desktop only */}
                    <div
                      aria-hidden="true"
                      className="gallery-overlay pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/55 via-transparent to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/[0.06]"
                    />
                    <span className="gallery-overlay pointer-events-none absolute bottom-4 left-4 text-[10px] tracking-[0.24em] text-[#F5F5F5]/80 uppercase">
                      {photo.id}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Fullscreen Editorial Lightbox */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Портрет ${activePhoto.id} из ${photos.length}`}
          onClick={closeLightbox}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const delta = endX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(delta) > 45) {
              if (delta > 0) showPrev();
              else showNext();
            }
          }}
          className="modal-backdrop fixed inset-0 z-[90] flex flex-col justify-between bg-[#080808]/96 p-4 backdrop-blur-md sm:p-8"
        >
          {/* Top Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex w-full max-w-[1440px] items-center justify-between"
          >
            <span className="text-xs tracking-[0.24em] text-[#858585] uppercase">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(photos.length).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Закрыть просмотр"
              className="btn-tactile inline-flex h-10 w-10 items-center justify-center border border-white/[0.12] text-[#F5F5F5] transition-colors hover:border-[#B9A58A] hover:text-[#B9A58A]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Center Photo */}
          <div className="relative flex flex-1 items-center justify-center py-4 sm:py-6">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showPrev();
              }}
              aria-label="Предыдущий портрет"
              className="btn-tactile absolute left-0 z-10 inline-flex h-11 w-11 items-center justify-center border border-white/[0.12] bg-[#080808]/75 text-[#F5F5F5] backdrop-blur-sm transition-colors hover:border-[#B9A58A] hover:text-[#B9A58A] sm:left-4 sm:h-12 sm:w-12"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <img
              key={activePhoto.id}
              src={activePhoto.src}
              alt={activePhoto.alt}
              onClick={(e) => e.stopPropagation()}
              className="modal-panel max-h-[78dvh] max-w-[86vw] object-contain shadow-2xl sm:max-w-[78vw]"
            />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
              aria-label="Следующий портрет"
              className="btn-tactile absolute right-0 z-10 inline-flex h-11 w-11 items-center justify-center border border-white/[0.12] bg-[#080808]/75 text-[#F5F5F5] backdrop-blur-sm transition-colors hover:border-[#B9A58A] hover:text-[#B9A58A] sm:right-4 sm:h-12 sm:w-12"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Quiet Footer Caption */}
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-center text-center">
            <p className="text-xs tracking-[0.12em] text-[#858585]">
              {activePhoto.alt}
            </p>
          </div>
        </div>
      )}
    </>
  );
};
