import React, { useEffect, useRef } from 'react';
import { Code2, Compass, Crown, GraduationCap, MapPin } from 'lucide-react';
import { gsap } from '../animations/gsapConfig';
import { PROFILE } from '../data/profile';
import { useReducedMotion } from '../hooks/useReducedMotion';

const STORY_BEATS = [
  {
    step: '01',
    title: 'Full-Stack Web Engineering',
    Icon: Code2,
    text: PROFILE.about.paragraphs[0],
  },
  {
    step: '02',
    title: 'Academic & Technical Path',
    Icon: GraduationCap,
    text: PROFILE.about.paragraphs[1],
  },
  {
    step: '03',
    title: 'Chess & Strategic Thinking',
    Icon: Crown,
    text: PROFILE.about.paragraphs[2],
  },
];

export default function About() {
  const sectionRef = useRef(null);
  const pinnedCardRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const headingWords = PROFILE.about.headline.split(' ');

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      // Word-by-word heading reveal
      gsap.fromTo(
        '.about-word',
        { opacity: 0.15, y: 16 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.04,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.about-heading',
            start: 'top 82%',
            once: true,
          },
        }
      );

      // Story cards progressive entrance
      gsap.fromTo(
        '.about-story-card',
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.18,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.about-story-list',
            start: 'top 80%',
            once: true,
          },
        }
      );

      // Controlled pinned left card on desktop viewports without trapping scroll
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        const splitEl = sectionRef.current?.querySelector('.about-split-container');
        const cardEl = pinnedCardRef.current;
        if (!splitEl || !cardEl) return undefined;

        const st = gsap.to(cardEl, {
          scrollTrigger: {
            trigger: splitEl,
            start: 'top 110px',
            end: () => `+=${Math.max(80, splitEl.offsetHeight - cardEl.offsetHeight)}`,
            pin: cardEl,
            pinSpacing: false,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        return () => {
          st.scrollTrigger?.kill();
          st.kill();
        };
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-10 py-24 sm:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Eyebrow */}
        <div className="mb-6 flex items-center gap-3">
          <span className="h-[1px] w-10 bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6]" />
          <span className="font-display text-xs font-semibold uppercase tracking-[0.28em] text-[#00D4FF]">
            About Me
          </span>
        </div>

        {/* Word-by-word Heading */}
        <h2 className="about-heading max-w-4xl font-display text-2xl sm:text-3xl md:text-4xl font-semibold leading-snug text-[#F8FAFC]">
          {headingWords.map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              className="about-word inline-block mr-[0.28em]"
            >
              {word}
            </span>
          ))}
        </h2>

        {/* Cinematic Split Layout */}
        <div className="about-split-container mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Pinned Identity & Focus Panel */}
          <div className="lg:col-span-5">
            <div
              ref={pinnedCardRef}
              className="glass-panel-strong rounded-3xl p-6 sm:p-8 shadow-glow-dual"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div>
                  <p className="font-display text-xs uppercase tracking-[0.2em] text-[#00D4FF]">
                    Developer Profile
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#F8FAFC]">
                    {PROFILE.name}
                  </h3>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#00D4FF]/35 bg-[#00D4FF]/10 text-[#00D4FF]">
                  <Compass className="h-5 w-5" />
                </span>
              </div>

              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-[#CBD5E1]">Focus</dt>
                  <dd className="text-right font-medium text-[#F8FAFC]">
                    {PROFILE.title}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-[#CBD5E1]">Location</dt>
                  <dd className="inline-flex items-center gap-1.5 text-right font-medium text-[#F8FAFC]">
                    <MapPin className="h-3.5 w-3.5 text-[#00D4FF]" />
                    <span>{PROFILE.location}</span>
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-[#CBD5E1]">Current Degree</dt>
                  <dd className="text-right font-medium text-[#F8FAFC]">
                    MCA (Expected 2027)
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-[#CBD5E1]">Completed</dt>
                  <dd className="text-right font-medium text-[#F8FAFC]">
                    BCA (2025)
                  </dd>
                </div>
              </dl>

              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="text-xs font-display uppercase tracking-[0.2em] text-[#CBD5E1]">
                  Interests &amp; Mindset
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {PROFILE.interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 px-3 py-1 text-xs font-medium text-[#F8FAFC]"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Editorial Story Beats */}
          <div className="about-story-list lg:col-span-7 space-y-6">
            {STORY_BEATS.map(({ step, title, Icon, text }) => (
              <article
                key={step}
                className="about-story-card group glass-panel rounded-3xl p-6 sm:p-8 transition-all duration-300 hover:border-[#00D4FF]/40 hover:shadow-glow-cyan"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00D4FF]/30 bg-[#00D4FF]/10 text-[#00D4FF] group-hover:scale-105 transition-transform">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-[#F8FAFC]">
                      {title}
                    </h3>
                  </div>
                  <span className="font-display text-sm font-bold text-[#8B5CF6]">
                    {step}
                  </span>
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
                  {text}
                </p>
              </article>
            ))}

            {/* Career Goals Card */}
            <article className="about-story-card glass-panel rounded-3xl border border-[#8B5CF6]/30 bg-gradient-to-br from-[#101827]/90 to-[#0B1220]/90 p-6 sm:p-8">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[#8B5CF6]">
                Career Direction
              </p>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
                Focused on engineering full-stack MERN applications with clean APIs,
                responsive user interfaces, real-time functionality, and thoughtful
                AI integrations — while continuously learning modern web architecture.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
