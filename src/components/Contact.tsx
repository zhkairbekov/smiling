import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Copy, Check } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../config/portfolio';
import { ACTOR_DATA } from '../data/actor';
import { Magnetic } from './Magnetic';
import { useReducedMotion } from '../hooks/useMotionPrefs';

gsap.registerPlugin(ScrollTrigger);

interface ContactRowItem {
  id: string;
  label: string;
  value: string;
  href: string;
  external: boolean;
  copyValue?: string;
}

export const Contact: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();

  const { contacts } = ACTOR_DATA;

  const items: ContactRowItem[] = [];

  if (contacts.phone?.trim() && contacts.phoneHref?.trim()) {
    items.push({
      id: 'phone',
      label: 'Телефон',
      value: contacts.phone.trim(),
      href: contacts.phoneHref.trim(),
      external: false,
      copyValue: contacts.phone.trim(),
    });
  }

  if (contacts.email?.trim()) {
    const email = contacts.email.trim();
    items.push({
      id: 'email',
      label: 'Почта',
      value: email,
      href: `mailto:${email}`,
      external: false,
      copyValue: email,
    });
  }

  if (contacts.whatsapp?.href) {
    items.push({
      id: 'whatsapp',
      label: contacts.whatsapp.label,
      value: 'Написать в чат',
      href: contacts.whatsapp.href,
      external: true,
    });
  }

  if (contacts.instagram?.href) {
    items.push({
      id: 'instagram',
      label: contacts.instagram.label,
      value: contacts.instagram.handle,
      href: contacts.instagram.href,
      external: true,
    });
  }

  if (contacts.telegram?.href) {
    items.push({
      id: 'telegram',
      label: contacts.telegram.label,
      value: contacts.telegram.handle,
      href: contacts.telegram.href,
      external: true,
    });
  }

  const handleCopy = (
    e: React.MouseEvent<HTMLButtonElement>,
    id: string,
    text: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (!navigator.clipboard) return;
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedId(id);
        window.setTimeout(() => {
          setCopiedId((prev) => (prev === id ? null : prev));
        }, 1800);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current.children,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: contentRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const primaryHref = contacts.whatsapp?.href || PORTFOLIO_CONFIG.contact.primaryHref;

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative w-full border-t border-white/[0.06] bg-[#111111] py-28 sm:py-36 lg:py-44"
    >
      <div
        ref={contentRef}
        className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14"
      >
        <p className="mb-5 text-[11px] font-medium tracking-[0.26em] text-[#B9A58A] uppercase">
          {PORTFOLIO_CONFIG.contact.subtitle}
        </p>

        <h2 className="font-display max-w-4xl text-[clamp(2.6rem,7.2vw,6.2rem)] font-light leading-[0.94] tracking-[-0.03em] text-[#F5F5F5]">
          {PORTFOLIO_CONFIG.contact.title}
        </h2>

        <div className="mt-10 sm:mt-14">
          <Magnetic>
            <a
              href={primaryHref}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="ОТКРЫТЬ"
              className="btn-tactile group inline-flex items-center gap-4 bg-[#F5F5F5] px-8 py-4.5 text-xs font-medium tracking-[0.22em] text-[#080808] uppercase hover:bg-[#B9A58A] sm:px-10 sm:py-5"
            >
              <span>{PORTFOLIO_CONFIG.contact.ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </Magnetic>
        </div>

        {/* Direct & Social Contact Grid — balanced columns for 4 or 5 channels, single tab-stop per link */}
        <div
          className={`mt-16 grid grid-cols-1 border-t border-white/[0.08] sm:mt-24 sm:grid-cols-2 ${
            items.length >= 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
          }`}
        >
          {items.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className="group relative flex items-center justify-between gap-2 border-b border-white/[0.08] py-6 transition-colors duration-300 hover:border-[#B9A58A]/60 sm:odd:pr-6 sm:even:pl-6 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0"
              >
                <a
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  data-cursor="ОТКРЫТЬ"
                  className="flex min-w-0 flex-1 items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] tracking-[0.22em] text-[#858585] uppercase transition-colors duration-200 group-hover:text-[#B9A58A]">
                      {item.label}
                    </p>
                    <p className="mt-1.5 truncate font-display text-lg font-light tracking-[-0.01em] text-[#F5F5F5] sm:text-xl">
                      {item.value}
                    </p>
                  </div>

                  {!item.copyValue && (
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#858585] transition-[transform,color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#B9A58A]"
                    />
                  )}
                </a>

                {item.copyValue && (
                  <button
                    type="button"
                    onClick={(e) => handleCopy(e, item.id, item.copyValue!)}
                    aria-label={isCopied ? `Скопировано: ${item.label}` : `Скопировать ${item.label}`}
                    title={isCopied ? 'Скопировано' : `Скопировать ${item.label}`}
                    className="btn-tactile inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/[0.08] text-[#858585] transition-colors duration-200 hover:border-[#B9A58A]/60 hover:text-[#B9A58A]"
                  >
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5 text-[#B9A58A]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
