import React from 'react';
import { PORTFOLIO_CONFIG } from '../config/portfolio';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-white/[0.06] bg-[#080808] py-8 pb-safe">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 sm:px-10 lg:px-14">
        <span className="font-display text-xs font-medium tracking-[0.28em] text-[#F5F5F5] uppercase">
          {PORTFOLIO_CONFIG.actor.nameLatin}
        </span>
        <span className="text-xs tracking-[0.18em] text-[#858585]">
          © {PORTFOLIO_CONFIG.actor.year}
        </span>
      </div>
    </footer>
  );
};
