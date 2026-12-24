import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ExternalLink, Github, X } from 'lucide-react';
import { PROFILE } from '../data/profile';

export default function ProjectModal({ project, onClose, onNext }) {
  useEffect(() => {
    if (!project) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight' && onNext) onNext();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose, onNext]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[8000] flex items-center justify-center p-4 sm:p-6 bg-[#09090B]/90"
          onClick={onClose}
        >
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-white/12 bg-[#111114] shadow-editorial"
          >
            {/* Full-bleed Studio Artwork Header */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#17171B]">
              {project.image && (
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#111114] via-[#111114]/35 to-transparent"
              />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-[#09090B]/80 text-[#F5F3EE] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#F5F3EE]/80 tabular-nums">
                  <span className="font-mono text-[#F59E0B]">Project {project.number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{project.year}</span>
                </div>
                <h3
                  id="project-modal-title"
                  className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F3EE]"
                >
                  {project.displayTitle}
                </h3>
                <p className="mt-1 font-serif italic text-base sm:text-lg text-[#F59E0B]">
                  {project.subtitle}
                </p>
              </div>
            </div>

            {/* Body Content */}
            <div className="p-6 sm:p-8 space-y-8">
              <p className="text-base leading-relaxed text-[#F5F3EE]/88 max-w-[64ch]">
                {project.description}
              </p>

              {/* Key Capabilities Ledger */}
              <div className="border-t border-white/[0.09] pt-6">
                <h4 className="text-xs font-medium uppercase tracking-[0.16em] text-[#A19E95]">
                  Key Capabilities
                </h4>
                <ul className="mt-4 divide-y divide-white/[0.06]">
                  {project.highlights.map((item, idx) => (
                    <li
                      key={item}
                      className="flex items-start gap-4 py-3 text-sm leading-relaxed text-[#F5F3EE]/85"
                    >
                      <span className="font-mono text-xs text-[#F59E0B] tabular-nums pt-0.5 shrink-0">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tech Stack Inline Row */}
              <div className="border-t border-white/[0.09] pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h4 className="text-xs font-medium uppercase tracking-[0.16em] text-[#A19E95]">
                  Technology Stack
                </h4>
                <p className="text-sm font-medium text-[#F5F3EE]">
                  {project.tech.join(' · ')}
                </p>
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.09] pt-6">
                <a
                  href={project.repoUrl || PROFILE.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#F5F3EE]/85 hover:text-[#F59E0B] transition-colors"
                >
                  <Github className="h-4 w-4" />
                  <span>{project.repoUrl ? 'View Repository' : 'Explore GitHub Profile'}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <div className="flex items-center gap-3">
                  {onNext && (
                    <button
                      type="button"
                      onClick={onNext}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F5F3EE] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Next Project</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg bg-[#F5F3EE] px-5 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-[#F59E0B] transition-colors whitespace-nowrap shrink-0"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
