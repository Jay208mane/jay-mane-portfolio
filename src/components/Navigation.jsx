import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Menu, X } from 'lucide-react';
import { NAV_ITEMS, PROFILE } from '../data/profile';
import { useScrollSpy } from '../hooks/useScrollSpy';
import MagneticButton from './MagneticButton';

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

export default function Navigation({ onDownloadResume }) {
  const activeId = useScrollSpy(SECTION_IDS);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (event, id) => {
    event.preventDefault();
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'py-3 bg-[#070B14]/75 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
          : 'py-5 bg-transparent'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        {/* Left: JM Logo */}
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, 'home')}
          aria-label="Jay Deepak Mane Home"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#00D4FF]/40 bg-[#101827]/90 font-display text-base font-bold tracking-tight text-[#F8FAFC] shadow-[0_0_20px_rgba(0,212,255,0.2)] transition-all duration-300 group-hover:border-[#00D4FF] group-hover:shadow-glow-cyan">
            <span className="text-gradient-neon">{PROFILE.shortLogo}</span>
          </span>
          <span className="hidden sm:inline-block font-display text-sm font-medium tracking-wide text-[#CBD5E1] group-hover:text-[#F8FAFC] transition-colors">
            Jay Mane
          </span>
        </a>

        {/* Center: Desktop Nav Links */}
        <ul className="hidden md:flex items-center gap-1 rounded-full border border-white/10 bg-[#0B1220]/70 px-2 py-1.5 backdrop-blur-md">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id} className="relative">
                <a
                  href={`#${item.id}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`relative z-10 block rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-[#F8FAFC]'
                      : 'text-[#CBD5E1] hover:text-[#F8FAFC]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#00D4FF]/20 to-[#8B5CF6]/25 border border-[#00D4FF]/40 shadow-[0_0_16px_rgba(0,212,255,0.22)]"
                    />
                  )}
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right: Download Resume & Mobile Toggle */}
        <div className="flex items-center gap-3">
          <MagneticButton
            type="button"
            onClick={onDownloadResume}
            className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#00D4FF]/40 bg-gradient-to-r from-[#00D4FF]/15 to-[#8B5CF6]/15 px-4 py-2 text-xs sm:text-sm font-medium text-[#F8FAFC] backdrop-blur-md transition-all duration-300 hover:border-[#00D4FF] hover:shadow-glow-cyan"
          >
            <Download className="h-4 w-4 text-[#00D4FF]" />
            <span>Download Resume</span>
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#101827]/80 text-[#F8FAFC] backdrop-blur-md hover:border-[#00D4FF]/50 transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="md:hidden mx-4 mt-3 rounded-2xl glass-panel-strong p-4 shadow-glow-dual"
          >
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => handleNavClick(e, item.id)}
                      className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-gradient-to-r from-[#00D4FF]/20 to-[#8B5CF6]/20 text-[#F8FAFC] border border-[#00D4FF]/35'
                          : 'text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-white/5'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-[#00D4FF] shadow-[0_0_8px_#00D4FF]" />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onDownloadResume();
                }}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#00D4FF]/40 bg-gradient-to-r from-[#00D4FF]/15 to-[#8B5CF6]/20 px-4 py-2.5 text-sm font-medium text-[#F8FAFC]"
              >
                <Download className="h-4 w-4 text-[#00D4FF]" />
                <span>Download Resume</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
