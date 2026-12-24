import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SKILL_CATEGORIES, SKILLS } from '../data/skills';
import { useReducedMotion } from '../hooks/useReducedMotion';

function updateSpotlight(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
}

export default function Skills() {
  const [activeCategory, setActiveCategory] = useState('All');
  const prefersReducedMotion = useReducedMotion();

  const filteredSkills =
    activeCategory === 'All'
      ? SKILLS
      : SKILLS.filter((skill) => skill.category === activeCategory);

  return (
    <section
      id="skills"
      className="relative z-10 py-24 sm:py-32 px-5 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1360px]">
        {/* Header + Category Tabs */}
        <div className="flex flex-col gap-8 border-b border-white/[0.09] pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-[#F59E0B] uppercase">
              03. Technical Stack
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F3EE]">
              Skills &amp;{' '}
              <span className="font-serif italic font-normal text-gold-gradient">
                Capabilities
              </span>
            </h2>
            <p className="mt-4 max-w-[52ch] text-sm sm:text-base leading-relaxed text-[#A19E95]">
              Core technologies and tooling behind every full-stack platform,
              real-time service, and AI utility I build.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            {SKILL_CATEGORIES.map((category) => {
              const selected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(category)}
                  className={`relative pb-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    selected ? 'text-[#F5F3EE]' : 'text-[#A19E95] hover:text-[#F5F3EE]'
                  }`}
                >
                  {category}
                  {selected && (
                    <motion.span
                      layoutId="skillCategoryUnderline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#F59E0B]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Architectural Spotlight Matrix */}
        <motion.div
          layout
          className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill, index) => (
              <motion.div
                key={skill.name}
                layout
                onMouseMove={updateSpotlight}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(index * 0.03, 0.24),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="spotlight-card group rounded-xl p-6 flex flex-col justify-between min-h-[152px]"
              >
                <div className="flex items-center justify-between gap-4 text-xs text-[#A19E95]">
                  <span className="font-mono tabular-nums text-[#F59E0B]/85">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{skill.category}</span>
                </div>

                <div className="mt-8">
                  <h3 className="font-display text-xl font-semibold tracking-tight text-[#F5F3EE] group-hover:text-[#F59E0B] transition-colors duration-200">
                    {skill.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A19E95]">
                    {skill.role}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
