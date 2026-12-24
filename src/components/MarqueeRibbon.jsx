import React from 'react';

const ITEMS = [
  'Full-Stack Engineering',
  'MERN Architecture',
  'Real-Time Systems',
  'AI-Assisted Workflows',
  'Interactive Interfaces',
  'Strategic Problem Solving',
];

export default function MarqueeRibbon() {
  return (
    <div
      aria-hidden="true"
      className="relative z-10 w-full overflow-hidden border-y border-white/[0.08] bg-[#0D0D10]/85 py-4"
    >
      <div className="marquee-track animate-marquee flex items-center gap-10 pr-10">
        {[...ITEMS, ...ITEMS, ...ITEMS, ...ITEMS].map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-10 whitespace-nowrap shrink-0">
            <span
              className={
                idx % 2 === 0
                  ? 'font-display text-sm sm:text-base font-medium tracking-wide text-[#F5F3EE]/85'
                  : 'font-serif italic text-base sm:text-lg text-[#F59E0B]/90'
              }
            >
              {item}
            </span>
            <span className="h-1 w-1 rounded-full bg-[#F5F3EE]/25" />
          </div>
        ))}
      </div>
    </div>
  );
}
