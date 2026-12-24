import React, { useEffect, useRef } from 'react';
import { gsap } from '../animations/gsapConfig';
import { PROFILE } from '../data/profile';
import { useReducedMotion } from '../hooks/useReducedMotion';

const CHAPTERS = [
  {
    number: '01',
    title: 'Full-Stack Web Engineering',
    text: PROFILE.about.paragraphs[0],
  },
  {
    number: '02',
    title: 'Academic & Technical Path',
    text: PROFILE.about.paragraphs[1],
  },
  {
    number: '03',
    title: 'Chess & Strategic Thinking',
    text: PROFILE.about.paragraphs[2],
  },
];

export default function About() {
  const sectionRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const words = PROFILE.about.headline.split(' ');

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about-reveal-word',
        { opacity: 0.22 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: {
            trigger: '.about-headline-trigger',
            start: 'top 82%',
            end: 'bottom 45%',
            scrub: 0.6,
          },
        }
      );

      gsap.from('.about-chapter-row', {
        opacity: 0,
        y: 24,
        stagger: 0.14,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about-chapters',
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-10 py-24 sm:py-32 px-5 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1360px]">
        {/* Section Eyebrow */}
        <p className="text-xs font-medium tracking-[0.16em] text-[#F59E0B] uppercase">
          01. About
        </p>

        {/* Scroll-Scrubbed Word Opacity Headline */}
        <h2 className="about-headline-trigger mt-5 max-w-4xl font-display text-3xl sm:text-4xl lg:text-5xl font-medium leading-[1.15] tracking-tight text-[#F5F3EE]">
          {words.map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              className="about-reveal-word inline-block mr-[0.26em]"
            >
              {word}
            </span>
          ))}
        </h2>

        {/* Asymmetric Monograph Spread */}
        <div className="mt-16 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16 border-t border-white/[0.09] pt-12">
          {/* Left Sticky Profile Ledger */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28 space-y-8">
              <div>
                <p className="font-serif italic text-xl sm:text-2xl leading-snug text-[#F5F3EE]/90">
                  &ldquo;Strategy on the board translates directly to clean
                  architecture in code.&rdquo;
                </p>
              </div>

              <dl className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="text-[#A19E95]">Name</dt>
                  <dd className="font-medium text-[#F5F3EE]">{PROFILE.name}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="text-[#A19E95]">Focus</dt>
                  <dd className="font-medium text-[#F5F3EE]">{PROFILE.title}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="text-[#A19E95]">Base</dt>
                  <dd className="font-medium text-[#F5F3EE] text-right">
                    Miraj, Maharashtra
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="text-[#A19E95]">Current</dt>
                  <dd className="font-medium text-[#F5F3EE] tabular-nums">
                    MCA · 2027
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="text-[#A19E95]">Completed</dt>
                  <dd className="font-medium text-[#F5F3EE] tabular-nums">
                    BCA · 2025
                  </dd>
                </div>
              </dl>

              <p className="text-xs text-[#A19E95]">
                Interests: <span className="text-[#F5F3EE]">{PROFILE.interests.join(' · ')}</span>
              </p>
            </div>
          </div>

          {/* Right Editorial Chapters */}
          <div className="about-chapters lg:col-span-8 divide-y divide-white/[0.09]">
            {CHAPTERS.map((chapter) => (
              <article
                key={chapter.number}
                className="about-chapter-row py-8 first:pt-0 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:gap-8"
              >
                <span className="sm:col-span-2 font-mono text-sm text-[#F59E0B] tabular-nums pt-1">
                  {chapter.number}
                </span>
                <div className="sm:col-span-10">
                  <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F5F3EE]">
                    {chapter.title}
                  </h3>
                  <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[#A19E95]">
                    {chapter.text}
                  </p>
                </div>
              </article>
            ))}

            <article className="about-chapter-row pt-8 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:gap-8">
              <span className="sm:col-span-2 font-mono text-sm text-[#F59E0B] pt-1">
                04
              </span>
              <div className="sm:col-span-10">
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F5F3EE]">
                  Direction &amp; Craft
                </h3>
                <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[#A19E95]">
                  Focused on engineering full-stack MERN applications with clean
                  APIs, responsive user interfaces, real-time functionality, and
                  thoughtful AI integrations — while continuously sharpening
                  modern web architecture.
                </p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
