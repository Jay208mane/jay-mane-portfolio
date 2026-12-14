import React from 'react';
import { ArrowUp, Github, Linkedin } from 'lucide-react';
import { NAV_ITEMS, PROFILE } from '../data/profile';
import MagneticButton from './MagneticButton';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (event, id) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#0B1220]/85 backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          {/* Left Identity */}
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#00D4FF]/40 bg-[#101827] font-display text-lg font-bold shadow-glow-cyan">
              <span className="text-gradient-neon">{PROFILE.shortLogo}</span>
            </span>
            <div>
              <p className="font-display text-lg font-bold text-[#F8FAFC]">
                {PROFILE.name}
              </p>
              <p className="text-xs sm:text-sm text-[#CBD5E1]">
                {PROFILE.title}
              </p>
            </div>
          </div>

          {/* Quick Navigation */}
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#CBD5E1]">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className="hover:text-[#00D4FF] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Socials & Back to Top */}
          <div className="flex items-center gap-3">
            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#101827] text-[#CBD5E1] hover:border-[#00D4FF] hover:text-[#00D4FF] transition-colors"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={PROFILE.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#101827] text-[#CBD5E1] hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors"
            >
              <Linkedin className="h-4 w-4" />
            </a>

            <MagneticButton
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="ml-2 inline-flex items-center gap-1.5 rounded-full border border-[#00D4FF]/40 bg-[#101827] px-4 py-2 text-xs font-display font-semibold text-[#F8FAFC] hover:border-[#00D4FF] hover:shadow-glow-cyan transition-all"
            >
              <ArrowUp className="h-3.5 w-3.5 text-[#00D4FF]" />
              <span>Top</span>
            </MagneticButton>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#CBD5E1]">
          <p>
            &copy; {currentYear} {PROFILE.name}. All rights reserved.
          </p>
          <p>{PROFILE.location}</p>
        </div>
      </div>
    </footer>
  );
}
