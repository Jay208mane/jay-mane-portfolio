import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Github, Layers, Sparkles } from 'lucide-react';
import { gsap } from '../animations/gsapConfig';
import { PROJECTS } from '../data/projects';
import { useReducedMotion } from '../hooks/useReducedMotion';
import ProjectModal from '../components/ProjectModal';

function ProjectVisualPreview({ project }) {
  return (
    <div
      className={`relative h-44 sm:h-52 w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${project.accent} p-5 flex flex-col justify-between`}
    >
      <div className="cyber-grid absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="absolute -right-8 -bottom-8 h-36 w-36 rounded-full blur-2xl opacity-50"
        style={{ backgroundColor: project.glowColor }}
      />

      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#070B14]/75 px-3 py-1 text-[10px] font-display font-semibold tracking-[0.2em] text-[#00D4FF]">
          <Layers className="h-3 w-3" />
          {project.visualTag}
        </span>
        <span className="font-display text-xs font-bold text-[#F8FAFC]/70">
          #{project.number}
        </span>
      </div>

      {/* Abstract Futuristic UI Wireframe Placeholder */}
      <div className="relative z-10 grid grid-cols-3 gap-2.5 pt-3">
        <div className="col-span-2 rounded-xl border border-white/15 bg-[#070B14]/75 p-3 backdrop-blur-sm">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#00D4FF]" />
            <span className="h-2 w-2 rounded-full bg-[#8B5CF6]" />
            <span className="h-2 w-10 rounded-full bg-white/15" />
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="h-2 w-4/5 rounded-full bg-gradient-to-r from-[#00D4FF]/60 to-[#8B5CF6]/40" />
            <div className="h-2 w-3/5 rounded-full bg-white/15" />
          </div>
        </div>
        <div className="rounded-xl border border-white/15 bg-[#070B14]/75 p-3 flex flex-col items-center justify-center backdrop-blur-sm">
          <Sparkles className="h-5 w-5 text-[#00D4FF]" />
          <span className="mt-1.5 text-[9px] font-display tracking-wider text-[#CBD5E1]">
            PREVIEW
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const sectionRef = useRef(null);
  const triggerRef = useRef(null);
  const trackRef = useRef(null);
  const mobileScrollRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || !triggerRef.current || !trackRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px)', () => {
        const track = trackRef.current;
        const trigger = triggerRef.current;
        if (!track || !trigger) return undefined;

        const getScrollAmount = () =>
          Math.max(0, track.scrollWidth - trigger.clientWidth + 48);

        const tween = gsap.to(track, {
          x: () => -getScrollAmount(),
          ease: 'none',
          scrollTrigger: {
            trigger,
            start: 'top top',
            end: () => `+=${Math.max(getScrollAmount(), 600)}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              setProgress(self.progress);
              const idx = Math.min(
                PROJECTS.length - 1,
                Math.floor(self.progress * PROJECTS.length)
              );
              setActiveIndex(idx);
            },
          },
        });

        // Subtle scale reveal when entering Projects section
        gsap.from('.project-card-desktop', {
          scale: 0.96,
          y: 18,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger,
            start: 'top 80%',
            once: true,
          },
        });

        return () => {
          tween.kill();
        };
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleMobileScroll = () => {
    const el = mobileScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const ratio = maxScroll > 0 ? el.scrollLeft / maxScroll : 0;
    setProgress(ratio);
    const idx = Math.min(
      PROJECTS.length - 1,
      Math.round(ratio * (PROJECTS.length - 1))
    );
    setActiveIndex(idx);
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative z-10 py-20 lg:py-0"
    >
      {/* Desktop Pinned Horizontal Showcase (>= 1024px) */}
      <div
        ref={triggerRef}
        className="hidden lg:flex min-h-screen flex-col justify-center overflow-hidden px-8 xl:px-14"
      >
        <div className="mx-auto w-full max-w-7xl pt-20 pb-8">
          <div className="flex items-end justify-between gap-6">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="h-[1px] w-10 bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6]" />
                <span className="font-display text-xs font-semibold uppercase tracking-[0.28em] text-[#00D4FF]">
                  Featured Builds
                </span>
              </div>
              <h2 className="font-display text-4xl font-bold text-[#F8FAFC]">
                Selected <span className="text-gradient-neon">Projects</span>
              </h2>
            </div>

            {/* Glowing Progress Indicator */}
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-3 text-xs font-display tracking-widest text-[#CBD5E1]">
                <span className="text-[#00D4FF]">
                  0{activeIndex + 1}
                </span>
                <span>/</span>
                <span>0{PROJECTS.length}</span>
              </div>
              <div className="h-1.5 w-48 overflow-hidden rounded-full bg-white/10">
                <div
                  style={{ width: `${Math.max(12, progress * 100)}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6] shadow-[0_0_12px_rgba(0,212,255,0.8)] transition-[width] duration-75"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Horizontal Track */}
        <div
          ref={trackRef}
          className="flex items-stretch gap-8 pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-16 pb-16 will-change-transform"
        >
          {PROJECTS.map((project, idx) => (
            <article
              key={project.id}
              data-cursor="project"
              className={`project-card-desktop group relative flex w-[620px] xl:w-[680px] shrink-0 flex-col justify-between rounded-3xl glass-panel-strong p-7 transition-all duration-300 hover:border-[#00D4FF]/55 hover:shadow-glow-dual ${
                activeIndex === idx ? 'border-[#00D4FF]/45' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display text-3xl font-bold text-gradient-neon">
                    {project.number}
                  </span>
                  <span className="rounded-full border border-white/15 bg-[#070B14]/70 px-3 py-1 text-xs font-medium text-[#CBD5E1]">
                    {project.category}
                  </span>
                </div>

                <ProjectVisualPreview project={project} />

                <h3 className="mt-6 font-display text-2xl font-bold text-[#F8FAFC] group-hover:text-[#00D4FF] transition-colors">
                  {project.title}
                </h3>
                <p className="mt-1 font-display text-xs uppercase tracking-[0.2em] text-[#8B5CF6]">
                  {project.subtitle}
                </p>
                <p className="mt-3 text-sm xl:text-base leading-relaxed text-[#CBD5E1]">
                  {project.description}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-white/10">
                <div className="flex flex-wrap gap-2 mb-5">
                  {project.tech.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-[#00D4FF]/25 bg-[#00D4FF]/10 px-3 py-1 text-xs font-medium text-[#F8FAFC]"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6] px-5 py-2.5 text-sm font-display font-semibold text-[#070B14] shadow-glow-cyan hover:brightness-110 transition-all"
                  >
                    <span>View Details</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#101827] px-4 py-2.5 text-sm font-medium text-[#F8FAFC] hover:border-[#00D4FF]/50 transition-colors"
                    >
                      <Github className="h-4 w-4 text-[#00D4FF]" />
                      <span>GitHub</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Mobile & Tablet Touch-Friendly Horizontal Carousel (< 1024px) */}
      <div className="lg:hidden px-4 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-4 flex items-center gap-3">
            <span className="h-[1px] w-10 bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6]" />
            <span className="font-display text-xs font-semibold uppercase tracking-[0.28em] text-[#00D4FF]">
              Featured Builds
            </span>
          </div>
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-bold text-[#F8FAFC]">
              Selected <span className="text-gradient-neon">Projects</span>
            </h2>
            <span className="font-display text-xs text-[#CBD5E1]">
              Swipe →
            </span>
          </div>

          <div
            ref={mobileScrollRef}
            onScroll={handleMobileScroll}
            className="no-scrollbar mt-8 flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4"
          >
            {PROJECTS.map((project) => (
              <article
                key={project.id}
                className="snap-center w-[86vw] max-w-[420px] shrink-0 rounded-3xl glass-panel-strong p-5 sm:p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-display text-2xl font-bold text-gradient-neon">
                      {project.number}
                    </span>
                    <span className="rounded-full border border-white/15 bg-[#070B14]/70 px-2.5 py-0.5 text-[11px] text-[#CBD5E1]">
                      {project.category}
                    </span>
                  </div>

                  <ProjectVisualPreview project={project} />

                  <h3 className="mt-5 font-display text-xl font-bold text-[#F8FAFC]">
                    {project.title}
                  </h3>
                  <p className="mt-1 font-display text-[11px] uppercase tracking-[0.18em] text-[#8B5CF6]">
                    {project.subtitle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#CBD5E1]">
                    {project.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-white/10">
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {project.tech.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-[#00D4FF]/25 bg-[#00D4FF]/10 px-2.5 py-0.5 text-[11px] text-[#F8FAFC]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6] px-4 py-2 text-xs sm:text-sm font-display font-semibold text-[#070B14]"
                    >
                      <span>View Details</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#101827] px-3.5 py-2 text-xs font-medium text-[#F8FAFC]"
                      >
                        <Github className="h-4 w-4 text-[#00D4FF]" />
                        <span>GitHub</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Mobile Progress Bar */}
          <div className="mt-3 flex items-center gap-3">
            <span className="font-display text-xs text-[#00D4FF]">
              0{activeIndex + 1}
            </span>
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                style={{ width: `${Math.max(15, progress * 100)}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6]"
              />
            </div>
            <span className="font-display text-xs text-[#CBD5E1]">
              0{PROJECTS.length}
            </span>
          </div>
        </div>
      </div>

      {/* Project Detail Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
