import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  Code2,
  Cpu,
  Database,
  Download,
  Github,
  Linkedin,
  MapPin,
  Server,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { PROFILE } from '../data/profile';
import { useReducedMotion } from '../hooks/useReducedMotion';
import MagneticButton from '../components/MagneticButton';

const FLOATING_TECH = [
  { label: 'React', Icon: Code2, pos: '-top-3 -left-6 sm:-left-10', delay: 0 },
  { label: 'Node.js', Icon: Server, pos: 'top-8 -right-8 sm:-right-12', delay: 0.8 },
  { label: 'MongoDB', Icon: Database, pos: 'bottom-6 -left-8 sm:-left-12', delay: 1.5 },
  { label: 'Express', Icon: Cpu, pos: '-bottom-2 -right-6 sm:-right-10', delay: 2.1 },
];

export default function Hero({ onDownloadResume }) {
  const prefersReducedMotion = useReducedMotion();
  const [hasProfilePhoto, setHasProfilePhoto] = useState(false);
  const [roleIndex, setRoleIndex] = useState(0);
  const [typedText, setTypedText] = useState(PROFILE.typingRoles[0]);
  const [isDeleting, setIsDeleting] = useState(false);
  const portraitRef = useRef(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  // Verify whether public/images/profile.jpg exists as an actual image file
  useEffect(() => {
    let cancelled = false;
    fetch(PROFILE.photoPath, { method: 'HEAD' })
      .then((res) => {
        const type = res.headers.get('content-type') || '';
        if (!cancelled && res.ok && type.startsWith('image/')) {
          setHasProfilePhoto(true);
        }
      })
      .catch(() => {
        if (!cancelled) setHasProfilePhoto(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Typing animation across developer roles
  useEffect(() => {
    if (prefersReducedMotion) {
      setTypedText(PROFILE.typingRoles[0]);
      return undefined;
    }

    const currentRole = PROFILE.typingRoles[roleIndex];
    let timeout;

    if (!isDeleting && typedText === currentRole) {
      timeout = setTimeout(() => setIsDeleting(true), 1800);
    } else if (isDeleting && typedText === '') {
      setIsDeleting(false);
      setRoleIndex((prev) => (prev + 1) % PROFILE.typingRoles.length);
    } else {
      const nextLength = isDeleting ? typedText.length - 1 : typedText.length + 1;
      timeout = setTimeout(
        () => setTypedText(currentRole.slice(0, nextLength)),
        isDeleting ? 45 : 85
      );
    }

    return () => clearTimeout(timeout);
  }, [typedText, isDeleting, roleIndex, prefersReducedMotion]);

  const handlePortraitMove = (event) => {
    if (prefersReducedMotion || !portraitRef.current) return;
    if (window.matchMedia && !window.matchMedia('(pointer: fine)').matches) return;
    const rect = portraitRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 12).toFixed(2)),
      rotateY: Number((x * 12).toFixed(2)),
    });
  };

  const resetPortraitTilt = () => setTilt({ rotateX: 0, rotateY: 0 });

  const scrollToProjects = () => {
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-28 pb-16 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Subtle ambient particles behind hero */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 h-[420px] w-[420px] rounded-full bg-[#00D4FF]/10 blur-[120px]" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 h-[360px] w-[360px] rounded-full bg-[#8B5CF6]/12 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        {/* Status badge above image */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-[#00D4FF]/35 bg-[#101827]/80 px-4 py-1.5 backdrop-blur-md shadow-[0_0_24px_rgba(0,212,255,0.16)]"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00D4FF] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#00D4FF]" />
          </span>
          <span className="font-display text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#F8FAFC]">
            {PROFILE.availability}
          </span>
        </motion.div>

        {/* Centered Circular Profile Photo with Orbit Rings & 3D Depth */}
        <motion.div
          ref={portraitRef}
          onMouseMove={handlePortraitMove}
          onMouseLeave={resetPortraitTilt}
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.82 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          style={{ perspective: 900 }}
          className="relative mb-9 flex items-center justify-center"
        >
          <div
            style={{
              transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
              transition: 'transform 0.2s ease-out',
            }}
            className="relative flex items-center justify-center"
          >
            {/* Outer soft neon glow */}
            <div
              aria-hidden="true"
              className="absolute -inset-6 rounded-full bg-gradient-to-tr from-[#00D4FF]/30 via-[#8B5CF6]/25 to-[#00D4FF]/30 blur-2xl animate-pulse-glow"
            />

            {/* Orbit Ring 1 (Outer dashed purple/cyan) */}
            <div
              aria-hidden="true"
              className="absolute -inset-7 sm:-inset-9 rounded-full border border-dashed border-[#8B5CF6]/45 animate-spin-reverse-slow pointer-events-none"
            >
              <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-[#8B5CF6] shadow-[0_0_14px_#8B5CF6]" />
            </div>

            {/* Orbit Ring 2 (Middle solid cyan accent) */}
            <div
              aria-hidden="true"
              className="absolute -inset-3.5 sm:-inset-4 rounded-full border border-[#00D4FF]/40 animate-spin-slow pointer-events-none"
            >
              <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-[#00D4FF] shadow-[0_0_12px_#00D4FF]" />
              <span className="absolute bottom-2 left-4 h-2 w-2 rounded-full bg-[#8B5CF6] shadow-[0_0_10px_#8B5CF6]" />
            </div>

            {/* Floating Technology Icons around the portrait */}
            {FLOATING_TECH.map(({ label, Icon, pos, delay }) => (
              <motion.div
                key={label}
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [0, -7, 0] }
                }
                transition={{
                  duration: 3.6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay,
                }}
                className={`hidden sm:flex absolute ${pos} z-20 items-center gap-1.5 rounded-full border border-white/15 bg-[#101827]/90 px-2.5 py-1 text-[11px] font-medium text-[#F8FAFC] backdrop-blur-md shadow-[0_0_18px_rgba(0,212,255,0.2)]`}
              >
                <Icon className="h-3.5 w-3.5 text-[#00D4FF]" />
                <span>{label}</span>
              </motion.div>
            ))}

            {/* Main Circular Border + Photo Container (~250px on desktop) */}
            <div className="relative h-[200px] w-[200px] sm:h-[230px] sm:w-[230px] md:h-[250px] md:w-[250px] rounded-full p-[3px] shadow-glow-dual">
              <div
                aria-hidden="true"
                className="neon-ring-gradient absolute inset-0 rounded-full animate-spin-slow"
              />
              <div className="relative h-full w-full overflow-hidden rounded-full bg-[#0B1220] ring-2 ring-[#070B14]">
                {hasProfilePhoto ? (
                  <img
                    src={PROFILE.photoPath}
                    alt="Jay Deepak Mane - MERN Stack Developer"
                    onError={() => setHasProfilePhoto(false)}
                    className="h-full w-full rounded-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-gradient-to-b from-[#101827] to-[#070B14] px-4 text-center">
                    <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-full border border-[#00D4FF]/40 bg-[#00D4FF]/10 text-[#00D4FF]">
                      <UserRound className="h-7 w-7" />
                    </div>
                    <span className="font-display text-lg font-bold tracking-wider text-gradient-neon">
                      JM
                    </span>
                    <span className="mt-1 text-[10px] leading-tight text-[#CBD5E1]">
                      Add photo at
                      <br />
                      <code className="text-[#00D4FF]">public/images/profile.jpg</code>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Missing photo helper banner if profile.jpg isn't present yet */}
        {!hasProfilePhoto && (
          <p className="mb-4 rounded-full border border-[#8B5CF6]/35 bg-[#101827]/75 px-3.5 py-1 text-xs text-[#CBD5E1]">
            Temporary placeholder shown — place your photo at{' '}
            <code className="text-[#00D4FF]">public/images/profile.jpg</code>
          </p>
        )}

        {/* Text Stagger Reveal */}
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="font-display text-xs sm:text-sm font-semibold tracking-[0.3em] text-[#00D4FF]"
        >
          HELLO, I&apos;M
        </motion.p>

        <motion.h1
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-2 font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#F8FAFC]"
        >
          JAY DEEPAK <span className="text-gradient-neon">MANE</span>
        </motion.h1>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.35 }}
          className="mt-3 flex flex-col items-center gap-2"
        >
          <p className="font-display text-sm sm:text-base font-semibold tracking-[0.24em] text-[#CBD5E1]">
            MERN STACK DEVELOPER
          </p>

          {/* Typing role switcher */}
          <div className="inline-flex min-h-[2rem] items-center gap-2 rounded-full border border-white/10 bg-[#101827]/70 px-4 py-1 text-sm sm:text-base font-medium text-[#F8FAFC] backdrop-blur-md">
            <Sparkles className="h-4 w-4 text-[#8B5CF6]" />
            <span className="font-display text-[#00D4FF]">{typedText}</span>
            {!prefersReducedMotion && (
              <span
                aria-hidden="true"
                className="inline-block h-4 w-[2px] animate-pulse bg-[#00D4FF]"
              />
            )}
          </div>
        </motion.div>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.45 }}
          className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#CBD5E1]"
        >
          {PROFILE.tagline}
        </motion.p>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.52 }}
          className="mt-3 inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#CBD5E1]"
        >
          <MapPin className="h-3.5 w-3.5 text-[#00D4FF]" />
          <span>{PROFILE.location}</span>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.6 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <MagneticButton
            type="button"
            onClick={scrollToProjects}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6] px-7 py-3.5 text-sm sm:text-base font-display font-semibold text-[#070B14] shadow-glow-dual transition-all duration-300 hover:brightness-110"
          >
            <span>Explore My Work</span>
            <ArrowDown className="h-4 w-4" />
          </MagneticButton>

          <MagneticButton
            type="button"
            onClick={onDownloadResume}
            className="inline-flex items-center gap-2 rounded-full border border-[#00D4FF]/45 bg-[#101827]/80 px-7 py-3.5 text-sm sm:text-base font-display font-semibold text-[#F8FAFC] backdrop-blur-md transition-all duration-300 hover:border-[#00D4FF] hover:shadow-glow-cyan"
          >
            <Download className="h-4 w-4 text-[#00D4FF]" />
            <span>Download Resume</span>
          </MagneticButton>
        </motion.div>

        {/* Social Icons */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.7 }}
          className="mt-7 flex items-center justify-center gap-4"
        >
          <MagneticButton
            as="a"
            href={PROFILE.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Jay Deepak Mane GitHub Profile"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#101827]/80 text-[#CBD5E1] backdrop-blur-md transition-all duration-300 hover:border-[#00D4FF] hover:text-[#00D4FF] hover:shadow-glow-cyan"
          >
            <Github className="h-5 w-5" />
          </MagneticButton>

          <MagneticButton
            as="a"
            href={PROFILE.socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Jay Deepak Mane LinkedIn Profile"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#101827]/80 text-[#CBD5E1] backdrop-blur-md transition-all duration-300 hover:border-[#8B5CF6] hover:text-[#8B5CF6] hover:shadow-glow-purple"
          >
            <Linkedin className="h-5 w-5" />
          </MagneticButton>
        </motion.div>
      </div>
    </section>
  );
}
