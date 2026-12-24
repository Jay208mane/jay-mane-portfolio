import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownRight, Download, Github, Linkedin } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { useReducedMotion } from '../hooks/useReducedMotion';
import MagneticButton from '../components/MagneticButton';

export default function Hero({ onDownloadResume }) {
  const prefersReducedMotion = useReducedMotion();
  const [hasProfilePhoto, setHasProfilePhoto] = useState(true);
  const [roleIndex, setRoleIndex] = useState(0);
  const frameRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % PROFILE.typingRoles.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion]);

  const handleFrameMove = (event) => {
    if (prefersReducedMotion || !frameRef.current) return;
    if (window.matchMedia && !window.matchMedia('(pointer: fine)').matches) return;
    const rect = frameRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTilt({
      rx: Number((-(py - 0.5) * 9).toFixed(2)),
      ry: Number(((px - 0.5) * 9).toFixed(2)),
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const resetFrame = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const scrollToProjects = () => {
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const ease = [0.16, 1, 0.3, 1];

  return (
    <section
      id="home"
      className="relative z-10 flex min-h-screen flex-col justify-between px-5 pt-28 pb-12 sm:px-8 lg:px-12"
    >
      <div className="mx-auto w-full max-w-[1360px] flex-1 flex flex-col justify-center">
        {/* Asymmetric Editorial Split */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* Left Typographic Column */}
          <div className="lg:col-span-7 flex flex-col items-start">
            {/* Unboxed quiet metadata line */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease }}
              className="mb-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#A19E95]"
            >
              <span className="text-[#F59E0B] font-medium">{PROFILE.availability}</span>
              <span aria-hidden="true">·</span>
              <span>{PROFILE.location}</span>
            </motion.div>

            {/* Monumental Display Headline with Mask Reveal */}
            <h1 className="font-display font-semibold leading-[0.98] tracking-[-0.035em] text-[#F5F3EE] text-[clamp(3.1rem,6.8vw,5.75rem)]">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={prefersReducedMotion ? false : { y: '108%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.8, ease }}
                  className="block"
                >
                  Jay Deepak
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-2">
                <motion.span
                  initial={prefersReducedMotion ? false : { y: '108%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.85, delay: 0.08, ease }}
                  className="block font-serif italic font-normal text-gold-gradient pr-3"
                >
                  Mane
                </motion.span>
              </span>
            </h1>

            {/* Kinetic Rotating Discipline Line */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.22, ease }}
              className="mt-6 flex items-center gap-3 text-base sm:text-lg text-[#F5F3EE]"
            >
              <span className="h-[1px] w-8 bg-[#F59E0B]" aria-hidden="true" />
              <div className="relative h-7 overflow-hidden min-w-[210px]">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={PROFILE.typingRoles[roleIndex]}
                    initial={prefersReducedMotion ? false : { y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={prefersReducedMotion ? undefined : { y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.42, ease }}
                    className="block font-medium tracking-tight text-[#F5F3EE]"
                  >
                    {PROFILE.typingRoles[roleIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Concise Editorial Lead */}
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.3, ease }}
              className="mt-5 max-w-[54ch] text-base sm:text-lg leading-relaxed text-[#A19E95]"
            >
              {PROFILE.tagline}
            </motion.p>

            {/* Single Primary CTA + Quiet Secondary Link */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.38, ease }}
              className="mt-9 flex flex-wrap items-center gap-6"
            >
              <MagneticButton
                type="button"
                onClick={scrollToProjects}
                strength={0.2}
                className="group inline-flex items-center gap-3 rounded-lg bg-[#F5F3EE] px-7 py-3.5 text-sm font-semibold text-[#09090B] hover:bg-[#F59E0B] transition-colors duration-200 whitespace-nowrap shrink-0"
              >
                <span>Explore Selected Work</span>
                <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </MagneticButton>

              <button
                type="button"
                onClick={onDownloadResume}
                className="link-underline inline-flex items-center gap-2 text-sm font-medium text-[#F5F3EE]/85 hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="h-4 w-4" />
                <span>Download Resume</span>
              </button>
            </motion.div>

            {/* Quiet Social Affordances */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.48, ease }}
              className="mt-8 flex items-center gap-5 text-sm text-[#A19E95]"
            >
              <a
                href={PROFILE.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-[#F5F3EE] transition-colors"
              >
                <Github className="h-4 w-4" />
                <span>GitHub</span>
              </a>
              <span aria-hidden="true" className="text-white/20">·</span>
              <a
                href={PROFILE.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-[#F5F3EE] transition-colors"
              >
                <Linkedin className="h-4 w-4" />
                <span>LinkedIn</span>
              </a>
            </motion.div>
          </div>

          {/* Right Editorial Cutout Portrait (no card box) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.14, ease }}
            className="hidden lg:flex lg:col-span-5 justify-end"
          >
            <div
              ref={frameRef}
              onMouseMove={handleFrameMove}
              onMouseLeave={resetFrame}
              style={{ perspective: 1100 }}
              className="relative w-full max-w-[400px] sm:max-w-[460px] flex items-end justify-center"
            >
              {/* Soft ambient warm glow directly behind portrait on the open canvas */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[78%] w-[78%] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.16)_0%,rgba(245,158,11,0.04)_48%,transparent_72%)] blur-2xl"
              />

              <div
                style={{
                  transform: `rotateX(${tilt.rx * 0.6}deg) rotateY(${tilt.ry * 0.6}deg)`,
                  transition:
                    tilt.rx === 0 && tilt.ry === 0
                      ? 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
                      : 'transform 0.12s ease-out',
                }}
                className="relative w-full"
              >
                {hasProfilePhoto ? (
                  <img
                    src={PROFILE.photoPath}
                    alt="Jay Deepak Mane — MERN Stack Developer"
                    referrerPolicy="no-referrer"
                    onError={() => setHasProfilePhoto(false)}
                    className="relative z-10 w-full h-auto max-h-[540px] object-contain object-bottom drop-shadow-[0_24px_48px_rgba(0,0,0,0.85)] [mask-image:linear-gradient(to_bottom,black_84%,transparent_100%)]"
                  />
                ) : (
                  <div className="flex aspect-[4/5] w-full items-center justify-center">
                    <span className="font-serif italic text-6xl text-[#F59E0B]/80">
                      JM
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Key Metric Strip beneath Hero Split */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5, ease }}
          className="mt-14 lg:mt-20 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-white/[0.09] pt-8 sm:grid-cols-4"
        >
          {PROFILE.metrics.map((metric) => (
            <div key={metric.label} className="flex flex-col gap-1">
              <span className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F3EE] tabular-nums">
                {metric.value}
              </span>
              <span className="text-xs sm:text-sm text-[#A19E95]">
                {metric.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
