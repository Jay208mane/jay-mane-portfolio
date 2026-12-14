import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, Github, Layers, X } from 'lucide-react';
import { PROFILE } from '../data/profile';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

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
          className="fixed inset-0 z-[8000] flex items-center justify-center p-4 sm:p-6 bg-[#070B14]/85 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl glass-panel-strong p-6 sm:p-8 shadow-glow-dual"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#101827] text-[#CBD5E1] hover:border-[#00D4FF]/60 hover:text-[#F8FAFC] transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="pr-12">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-display text-xs font-bold tracking-[0.25em] text-[#00D4FF]">
                  PROJECT {project.number}
                </span>
                <span className="rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 px-3 py-0.5 text-xs font-medium text-[#F8FAFC]">
                  {project.category}
                </span>
              </div>

              <h3
                id="project-modal-title"
                className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]"
              >
                {project.title}
              </h3>
              <p className="mt-1 font-display text-sm font-medium text-[#00D4FF]">
                {project.subtitle}
              </p>
            </div>

            {/* Futuristic Project Preview Banner */}
            <div
              className={`mt-6 relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${project.accent} p-6`}
            >
              <div className="cyber-grid absolute inset-0 opacity-60" />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#070B14]/70 px-3 py-1 text-[11px] font-display font-semibold tracking-widest text-[#00D4FF]">
                    <Layers className="h-3.5 w-3.5" />
                    {project.visualTag}
                  </span>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
                    {project.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Highlights */}
            <div className="mt-6">
              <h4 className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[#CBD5E1]">
                Key Capabilities
              </h4>
              <ul className="mt-3 space-y-2.5">
                {project.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#F8FAFC]/90"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D4FF]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tech Stack */}
            <div className="mt-6">
              <h4 className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[#CBD5E1]">
                Technology Stack
              </h4>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.tech.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[#00D4FF]/30 bg-[#00D4FF]/10 px-3.5 py-1 text-xs font-medium text-[#F8FAFC]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer actions */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#00D4FF]/45 bg-[#00D4FF]/15 px-5 py-2.5 text-sm font-medium text-[#F8FAFC] hover:border-[#00D4FF] hover:shadow-glow-cyan transition-all"
                >
                  <Github className="h-4 w-4 text-[#00D4FF]" />
                  <span>View Repository</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <a
                  href={PROFILE.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#101827] px-5 py-2.5 text-xs sm:text-sm font-medium text-[#CBD5E1] hover:border-[#00D4FF]/50 hover:text-[#F8FAFC] transition-all"
                >
                  <Github className="h-4 w-4 text-[#00D4FF]" />
                  <span>Explore GitHub Profile</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}

              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6] px-6 py-2.5 text-sm font-display font-semibold text-[#070B14] hover:brightness-110 transition-all"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
