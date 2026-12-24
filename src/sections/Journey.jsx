import React, { useEffect, useRef } from 'react';
import { gsap } from '../animations/gsapConfig';
import { JOURNEY_ITEMS } from '../data/journey';
import { useReducedMotion } from '../hooks/useReducedMotion';

export default function Journey() {
  const sectionRef = useRef(null);
  const spineRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      if (spineRef.current) {
        gsap.fromTo(
          spineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.journey-list',
              start: 'top 76%',
              end: 'bottom 68%',
              scrub: 0.5,
            },
          }
        );
      }

      gsap.from('.journey-row', {
        opacity: 0,
        y: 26,
        stagger: 0.14,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.journey-list',
          start: 'top 80%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="relative z-10 py-24 sm:py-32 px-5 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1360px]">
        <div className="border-b border-white/[0.09] pb-10">
          <p className="text-xs font-medium tracking-[0.16em] text-[#F59E0B] uppercase">
            04. Chronicle
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F3EE]">
            Development{' '}
            <span className="font-serif italic font-normal text-gold-gradient">
              Journey
            </span>
          </h2>
          <p className="mt-4 max-w-[54ch] text-sm sm:text-base leading-relaxed text-[#A19E95]">
            Academic foundations and independent engineering milestones shaping my
            path as a MERN Stack Developer.
          </p>
        </div>

        <div className="journey-list relative mt-4">
          {/* Background & Scroll-Scrubbed Molten Gold Hairline */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-[240px] top-0 bottom-0 w-[1px] bg-white/[0.08]"
          />
          <div
            ref={spineRef}
            aria-hidden="true"
            style={{ transformOrigin: 'top center' }}
            className="hidden md:block absolute left-[240px] top-0 bottom-0 w-[1px] bg-gradient-to-b from-[#FDE68A] via-[#F59E0B] to-[#D97706]"
          />

          <div className="divide-y divide-white/[0.09]">
            {JOURNEY_ITEMS.map((item) => (
              <article
                key={item.id}
                className="journey-row group relative grid grid-cols-1 gap-4 py-10 md:grid-cols-[240px_1fr] md:gap-12"
              >
                {/* Left Period Column */}
                <div className="md:pr-8 flex flex-col gap-1">
                  <span className="font-serif italic text-xl sm:text-2xl text-[#F59E0B]">
                    {item.period}
                  </span>
                  <span className="text-xs text-[#A19E95]">{item.type}</span>
                </div>

                {/* Right Milestone Content */}
                <div className="relative md:pl-8">
                  <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F5F3EE] group-hover:text-[#F59E0B] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-[#F5F3EE]/78">
                    {item.institution}
                  </p>
                  <p className="mt-3 max-w-[64ch] text-sm sm:text-base leading-relaxed text-[#A19E95]">
                    {item.description}
                  </p>
                  <p className="mt-4 text-xs text-[#A19E95]">
                    {item.tags.join(' · ')}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
