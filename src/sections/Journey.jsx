import React, { useEffect, useRef } from 'react';
import { Code2, GraduationCap, Sparkles } from 'lucide-react';
import { gsap } from '../animations/gsapConfig';
import { JOURNEY_ITEMS } from '../data/journey';
import { useReducedMotion } from '../hooks/useReducedMotion';

export default function Journey() {
  const sectionRef = useRef(null);
  const lineRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.journey-timeline',
              start: 'top 75%',
              end: 'bottom 70%',
              scrub: 0.6,
            },
          }
        );
      }

      gsap.from('.journey-item', {
        opacity: 0,
        y: 30,
        stagger: 0.16,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.journey-timeline',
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
      className="relative z-10 py-24 sm:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-5xl">
        {/* Heading */}
        <div className="text-center">
          <div className="mb-4 inline-flex items-center gap-3">
            <span className="h-[1px] w-8 bg-[#00D4FF]" />
            <span className="font-display text-xs font-semibold uppercase tracking-[0.28em] text-[#00D4FF]">
              Education &amp; Growth
            </span>
            <span className="h-[1px] w-8 bg-[#8B5CF6]" />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
            Development <span className="text-gradient-neon">Journey</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-[#CBD5E1]">
            Academic foundation and independent engineering milestones shaping my work
            as a MERN Stack Developer.
          </p>
        </div>

        {/* Timeline */}
        <div className="journey-timeline relative mt-16">
          {/* Static Background Track */}
          <div
            aria-hidden="true"
            className="absolute left-5 md:left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-white/10"
          />
          {/* Animated Glowing Line */}
          <div
            ref={lineRef}
            aria-hidden="true"
            style={{ transformOrigin: 'top center' }}
            className="absolute left-5 md:left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[#00D4FF] via-[#60A5FA] to-[#8B5CF6] shadow-[0_0_14px_rgba(0,212,255,0.6)]"
          />

          <div className="space-y-10">
            {JOURNEY_ITEMS.map((item, idx) => {
              const isLeft = idx % 2 === 0;
              const isCyan = item.accent === 'cyan';
              const Icon =
                item.type === 'Education'
                  ? GraduationCap
                  : item.type === 'Development Milestone'
                    ? Code2
                    : Sparkles;

              return (
                <div
                  key={item.id}
                  className={`journey-item relative flex flex-col md:flex-row ${
                    isLeft ? 'md:justify-start' : 'md:justify-end'
                  }`}
                >
                  {/* Node Marker */}
                  <div
                    aria-hidden="true"
                    className={`absolute left-5 md:left-1/2 top-6 -translate-x-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full border bg-[#070B14] ${
                      isCyan
                        ? 'border-[#00D4FF] text-[#00D4FF] shadow-glow-cyan'
                        : 'border-[#8B5CF6] text-[#8B5CF6] shadow-glow-purple'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Card */}
                  <div
                    className={`ml-12 md:ml-0 md:w-[calc(50%-2.5rem)] ${
                      isLeft ? 'md:pr-2' : 'md:pl-2'
                    }`}
                  >
                    <article
                      className={`glass-panel rounded-3xl p-6 transition-all duration-300 ${
                        isCyan
                          ? 'hover:border-[#00D4FF]/45 hover:shadow-glow-cyan'
                          : 'hover:border-[#8B5CF6]/45 hover:shadow-glow-purple'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-3 py-0.5 text-xs font-display font-semibold ${
                            isCyan
                              ? 'border-[#00D4FF]/35 bg-[#00D4FF]/10 text-[#00D4FF]'
                              : 'border-[#8B5CF6]/35 bg-[#8B5CF6]/10 text-[#8B5CF6]'
                          }`}
                        >
                          {item.period}
                        </span>
                        <span className="text-xs font-medium text-[#CBD5E1]">
                          {item.type}
                        </span>
                      </div>

                      <h3 className="mt-4 font-display text-lg sm:text-xl font-bold text-[#F8FAFC]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-[#00D4FF]/90">
                        {item.institution}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                        {item.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-white/10 bg-[#0B1220]/80 px-2.5 py-0.5 text-[11px] text-[#CBD5E1]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </article>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
