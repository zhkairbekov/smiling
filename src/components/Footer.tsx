import React from 'react';
import { ExternalLink } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../config/portfolio';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-white/[0.06] bg-[#080808] py-8 pb-safe sm:py-10">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-6 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-14">
        <div className="flex items-center justify-between gap-6 sm:justify-start">
          <span className="font-display text-xs font-medium tracking-[0.28em] text-[#F5F5F5] uppercase">
            {PORTFOLIO_CONFIG.actor.nameLatin}
          </span>
          <span className="text-xs tracking-[0.18em] text-[#858585]">
            © {PORTFOLIO_CONFIG.actor.year}
          </span>
        </div>

        <a
          href="https://kairbekoff.netlify.app/"
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="ОТКРЫТЬ"
          className="btn-tactile group inline-flex w-full items-center gap-3.5 border border-white/[0.09] bg-[#111111] px-3.5 py-2.5 transition-[border-color,background-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[#B9A58A]/55 hover:bg-[#151412] sm:w-auto"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden border border-white/[0.08] bg-[#080808] transition-colors duration-300 group-hover:border-[#B9A58A]/45">
            <img
              src="/media/developer-logo.webp"
              alt="Каирбеков Жанат — Создатель сайта"
              loading="lazy"
              width={40}
              height={40}
              decoding="async"
              className="h-8 w-8 object-contain transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105"
            />
          </span>

          <span className="flex min-w-0 flex-col">
            <span className="text-[10px] font-medium tracking-[0.16em] text-[#858585] uppercase transition-colors duration-200 group-hover:text-[#B9A58A]">
              Авторская разработка
            </span>
            <span className="mt-0.5 inline-flex items-center gap-2 font-display text-[13px] font-normal tracking-[0.01em] text-[#F5F5F5] transition-colors duration-200 group-hover:text-[#B9A58A] sm:text-[14px]">
              <span className="truncate">Каирбеков Жанат — Создатель сайта</span>
              <ExternalLink
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-[#858585] transition-[transform,color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#B9A58A]"
              />
            </span>
          </span>
        </a>
      </div>
    </footer>
  );
};
