import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Atom,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Github,
  Layers,
  Palette,
  Server,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import { SKILL_CATEGORIES, SKILLS } from '../data/skills';
import { useReducedMotion } from '../hooks/useReducedMotion';

const ICON_MAP = {
  code: Code2,
  palette: Palette,
  sparkles: Sparkles,
  atom: Atom,
  server: Server,
  layers: Layers,
  terminal: Terminal,
  database: Database,
  cpu: Cpu,
  gitBranch: GitBranch,
  github: Github,
  wrench: Wrench,
};

const SkillCard = React.forwardRef(function SkillCard(
  { skill, index, prefersReducedMotion },
  ref
) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const Icon = ICON_MAP[skill.iconKey] || Code2;
  const isCyan = skill.accent === 'cyan';

  const handleMouseMove = (event) => {
    if (prefersReducedMotion) return;
    if (window.matchMedia && !window.matchMedia('(pointer: fine)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 14).toFixed(2)),
      rotateY: Number((x * 14).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rotateX: 0, rotateY: 0 });

  return (
    <motion.div
      ref={ref}
      layout
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.92 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.32) }}
      style={{ perspective: 800 }}
    >
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transition:
            tilt.rotateX === 0 && tilt.rotateY === 0
              ? 'transform 0.35s ease-out'
              : 'transform 0.08s ease-out',
        }}
        className={`group relative h-full overflow-hidden rounded-2xl glass-panel p-6 transition-all duration-300 ${
          isCyan
            ? 'hover:border-[#00D4FF]/55 hover:shadow-glow-cyan'
            : 'hover:border-[#8B5CF6]/55 hover:shadow-glow-purple'
        }`}
      >
        {/* Ambient hover gradient */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${
            isCyan ? 'bg-[#00D4FF]/20' : 'bg-[#8B5CF6]/25'
          }`}
        />

        <div className="relative z-10 flex items-start justify-between gap-4">
          <motion.div
            animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
            transition={{
              duration: 3.4,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: (index % 4) * 0.35,
            }}
            className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
              isCyan
                ? 'border-[#00D4FF]/35 bg-[#00D4FF]/10 text-[#00D4FF]'
                : 'border-[#8B5CF6]/35 bg-[#8B5CF6]/10 text-[#8B5CF6]'
            }`}
          >
            <Icon className="h-6 w-6" />
          </motion.div>

          <span className="rounded-full border border-white/10 bg-[#0B1220]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#CBD5E1]">
            {skill.category}
          </span>
        </div>

        <h3 className="relative z-10 mt-5 font-display text-lg font-bold text-[#F8FAFC] group-hover:text-gradient-neon transition-colors">
          {skill.name}
        </h3>
        <p className="relative z-10 mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">
          {skill.role}
        </p>
      </div>
    </motion.div>
  );
});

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
      className="relative z-10 py-24 sm:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[1px] w-10 bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6]" />
              <span className="font-display text-xs font-semibold uppercase tracking-[0.28em] text-[#00D4FF]">
                Technical Stack
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
              Core Skills &amp; <span className="text-gradient-neon">Technologies</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-[#CBD5E1]">
              Tools and technologies I use to architect full-stack MERN applications,
              real-time backends, and AI-powered utilities.
            </p>
          </div>

          {/* Category Filter */}
          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="flex flex-wrap gap-2"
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
                  className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-200 ${
                    selected
                      ? 'bg-gradient-to-r from-[#00D4FF]/25 to-[#8B5CF6]/25 text-[#F8FAFC] border border-[#00D4FF]/55 shadow-glow-cyan'
                      : 'border border-white/10 bg-[#101827]/70 text-[#CBD5E1] hover:text-[#F8FAFC] hover:border-white/25'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Skills Grid */}
        <motion.div
          layout
          className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill, index) => (
              <SkillCard
                key={skill.name}
                skill={skill}
                index={index}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
