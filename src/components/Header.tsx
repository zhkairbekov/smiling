import React, { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../config/portfolio';
import { ACTOR_DATA } from '../data/actor';

interface HeaderProps {
  showProfile?: boolean;
  showWorks?: boolean;
  onScrollToSection: (href: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  showProfile = false,
  showWorks = false,
  onScrollToSection,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { label: 'Home', href: '#top', visible: true },
    { label: 'About', href: '#about', visible: true },
    { label: 'Profile', href: '#profile', visible: showProfile },
    { label: 'Showreel', href: '#showreel', visible: true },
    { label: 'Works', href: '#works', visible: showWorks },
    { label: 'Gallery', href: '#gallery', visible: true },
    { label: 'Contact', href: '#contact', visible: true },
  ].filter((item) => item.visible);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    setMenuOpen(false);
    onScrollToSection(href);
  };

  const { contacts } = ACTOR_DATA;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
          scrolled
            ? 'border-b border-white/[0.06] bg-[#080808]/80 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 sm:h-20 sm:px-10 lg:px-14">
          <a
            href="#top"
            onClick={(e) => handleNavClick(e, '#top')}
            className="font-display text-sm font-medium tracking-[0.28em] text-[#F5F5F5] uppercase transition-colors duration-200 hover:text-[#B9A58A]"
            aria-label="ALMAT — Back to top"
          >
            {PORTFOLIO_CONFIG.actor.nameLatin}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:gap-9 md:flex"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="link-editorial text-xs font-normal tracking-[0.18em] text-[#F5F5F5]/80 uppercase transition-colors duration-200 hover:text-[#F5F5F5]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="btn-tactile inline-flex h-10 w-10 items-center justify-center text-[#F5F5F5] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Fullscreen Minimal Drawer */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-40 flex flex-col justify-between bg-[#080808] px-6 pt-28 pb-safe transition-[opacity,visibility] duration-300 md:hidden ${
          menuOpen ? 'visible opacity-100' : 'invisible pointer-events-none opacity-0'
        }`}
      >
        <nav aria-label="Mobile navigation" className="flex flex-col gap-5">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className="font-display text-3xl font-light tracking-[-0.01em] text-[#F5F5F5] transition-colors duration-200 hover:text-[#B9A58A]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="border-t border-white/[0.08] pt-6">
          <p className="mb-3 text-[11px] tracking-[0.22em] text-[#858585] uppercase">
            Direct Contact
          </p>
          {contacts.phone && contacts.phoneHref && (
            <a
              href={contacts.phoneHref}
              className="mb-4 block font-display text-lg font-light text-[#F5F5F5] hover:text-[#B9A58A]"
            >
              {contacts.phone}
            </a>
          )}
          <div className="flex flex-wrap gap-5">
            {[contacts.whatsapp, contacts.instagram, contacts.telegram]
              .filter(Boolean)
              .map((s) => (
                <a
                  key={s!.label}
                  href={s!.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-[#F5F5F5]/85 hover:text-[#B9A58A]"
                >
                  <span>{s!.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#B9A58A]" />
                </a>
              ))}
          </div>
        </div>
      </div>
    </>
  );
};
