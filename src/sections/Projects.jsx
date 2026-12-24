import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, LayoutGrid, List } from 'lucide-react';
import { PROJECT_FILTERS, PROJECTS } from '../data/projects';
import { useReducedMotion } from '../hooks/useReducedMotion';
import ProjectModal from '../components/ProjectModal';

function updateSpotlight(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
}

function ProjectArtwork({ project, isFeatured }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-lg bg-[#16161A] ${
        isFeatured ? 'aspect-[16/10] lg:aspect-[16/9]' : 'aspect-[4/3]'
      }`}
    >
      {!imgFailed && project.image ? (
        <img
          src={project.image}
          alt={project.imageAlt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1A1815] to-[#09090B] p-6 text-center">
          <span className="font-serif italic text-3xl text-[#F59E0B]/80">
            {project.displayTitle}
          </span>
        </div>
      )}

      {/* Subtle bottom scrim on hover for depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/55 via-transparent to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-60"
      />
    </div>
  );
}

export default function Projects() {
  const prefersReducedMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'index'
  const [selectedProject, setSelectedProject] = useState(null);
  const [hoveredProject, setHoveredProject] = useState(null);
  const previewPos = useRef({ x: 0, y: 0 });
  const previewElRef = useRef(null);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.filterGroup.includes(activeFilter));
  }, [activeFilter]);

  const handleIndexMove = (event) => {
    if (prefersReducedMotion || !previewElRef.current) return;
    previewPos.current = { x: event.clientX, y: event.clientY };
    previewElRef.current.style.transform = `translate3d(${event.clientX + 26}px, ${event.clientY - 110}px, 0)`;
  };

  const handleSelectProject = (project) => {
    setHoveredProject(null);
    setSelectedProject(project);
  };

  const handleNextProject = () => {
    if (!selectedProject) return;
    const idx = PROJECTS.findIndex((p) => p.id === selectedProject.id);
    const next = PROJECTS[(idx + 1) % PROJECTS.length];
    setSelectedProject(next);
  };

  return (
    <section
      id="projects"
      className="relative z-10 py-24 sm:py-32 px-5 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1360px]">
        {/* Section Header + Controls */}
        <div className="flex flex-col gap-8 border-b border-white/[0.09] pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-[#F59E0B] uppercase">
              02. Selected Works
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F3EE]">
              Featured{' '}
              <span className="font-serif italic font-normal text-gold-gradient">
                Projects
              </span>
            </h2>
            <p className="mt-4 max-w-[52ch] text-sm sm:text-base leading-relaxed text-[#A19E95]">
              Full-stack platforms, real-time multiplayer systems, and AI-assisted
              utilities engineered with precision and practical purpose.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 lg:justify-end">
            {/* Functional Filter Controls */}
            <div
              role="tablist"
              aria-label="Filter projects"
              className="flex items-center gap-1 rounded-lg bg-[#111114] p-1 border border-white/[0.08]"
            >
              {PROJECT_FILTERS.map((filter) => {
                const isActive = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(filter)}
                    className={`relative rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                      isActive ? 'text-[#09090B]' : 'text-[#A19E95] hover:text-[#F5F3EE]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="projectFilterTab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-[#F5F3EE]"
                      />
                    )}
                    <span className="relative z-10">{filter}</span>
                  </button>
                );
              })}
            </div>

            {/* Grid vs Index View Switcher */}
            <div
              aria-label="Switch project layout"
              className="flex items-center gap-1 rounded-lg bg-[#111114] p-1 border border-white/[0.08]"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Showcase grid view"
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#F59E0B] text-[#09090B]'
                    : 'text-[#A19E95] hover:text-[#F5F3EE]'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('index')}
                aria-label="Editorial index view"
                aria-pressed={viewMode === 'index'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                  viewMode === 'index'
                    ? 'bg-[#F59E0B] text-[#09090B]'
                    : 'text-[#A19E95] hover:text-[#F5F3EE]'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* View Modes */}
        <AnimatePresence mode="wait">
          {viewMode === 'grid' ? (
            <motion.div
              key={`grid-${activeFilter}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {filteredProjects.map((project, idx) => {
                const isFeatured = idx === 0 && activeFilter === 'All';
                return (
                  <motion.article
                    key={project.id}
                    data-cursor="project"
                    onMouseMove={updateSpotlight}
                    onClick={() => handleSelectProject(project)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectProject(project);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Open case study for ${project.displayTitle}`}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.55,
                      delay: Math.min(idx * 0.06, 0.24),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`spotlight-card group cursor-pointer rounded-xl p-5 sm:p-6 flex flex-col justify-between ${
                      isFeatured ? 'md:col-span-2 lg:col-span-2' : ''
                    }`}
                  >
                    <div>
                      <ProjectArtwork project={project} isFeatured={isFeatured} />

                      {/* Clean unboxed metadata */}
                      <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A19E95] tabular-nums">
                        <span className="font-mono text-[#F59E0B]">{project.number}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{project.year}</span>
                      </div>

                      <div className="mt-2.5 flex items-start justify-between gap-4">
                        <h3
                          className={`font-display font-semibold tracking-tight text-[#F5F3EE] group-hover:text-[#F59E0B] transition-colors ${
                            isFeatured ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                          }`}
                        >
                          {project.displayTitle}
                        </h3>
                        <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-[#A19E95] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F59E0B]" />
                      </div>

                      <p className="mt-1 text-sm text-[#F5F3EE]/70">
                        {project.subtitle}
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-[#A19E95] max-w-[58ch]">
                        {project.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs text-[#A19E95]">
                      <span className="truncate">
                        {project.tech.slice(0, isFeatured ? 5 : 3).join(' · ')}
                      </span>
                      <span className="font-medium text-[#F5F3EE] group-hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0">
                        Case Study
                      </span>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key={`index-${activeFilter}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onMouseMove={handleIndexMove}
              onMouseLeave={() => setHoveredProject(null)}
              className="relative mt-6 divide-y divide-white/[0.09] border-b border-white/[0.09]"
            >
              {filteredProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  data-cursor="project"
                  onMouseEnter={() => setHoveredProject(project)}
                  onClick={() => handleSelectProject(project)}
                  className="group w-full py-7 sm:py-9 text-left flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between transition-colors hover:bg-white/[0.015] px-2"
                >
                  <div className="flex items-baseline gap-5 sm:gap-8 min-w-0">
                    <span className="font-mono text-xs sm:text-sm text-[#F59E0B] tabular-nums shrink-0">
                      {project.number}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-serif italic text-3xl sm:text-4xl lg:text-5xl text-[#F5F3EE] group-hover:text-[#F59E0B] transition-all duration-300 group-hover:translate-x-2">
                        {project.displayTitle}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-[#A19E95] sm:hidden">
                        {project.subtitle} · {project.year}
                      </p>
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-8 text-sm text-[#A19E95] shrink-0">
                    <span>{project.subtitle}</span>
                    <span className="font-mono tabular-nums text-[#F5F3EE]/65">
                      {project.year}
                    </span>
                    <ArrowUpRight className="h-5 w-5 text-[#F5F3EE]/60 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[#F59E0B]" />
                  </div>
                </button>
              ))}

              {/* Floating Cursor-Tracking Preview Image (Desktop pointer: fine only) */}
              {!prefersReducedMotion && (
                <div
                  ref={previewElRef}
                  aria-hidden="true"
                  className={`hidden lg:block fixed top-0 left-0 z-30 pointer-events-none w-[280px] aspect-[4/3] overflow-hidden rounded-lg border border-[#F59E0B]/40 bg-[#111114] shadow-editorial transition-opacity duration-200 ${
                    hoveredProject ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {hoveredProject && (
                    <img
                      src={hoveredProject.image}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Case Study Drawer/Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onNext={handleNextProject}
      />
    </section>
  );
}
