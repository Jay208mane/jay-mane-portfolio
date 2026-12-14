import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../animations/gsapConfig';
import { useReducedMotion } from '../hooks/useReducedMotion';

export default function ScrollProgress() {
  const barRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!barRef.current) return undefined;

    if (prefersReducedMotion) {
      const updateSimple = () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? window.scrollY / docHeight : 0;
        if (barRef.current) {
          barRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
        }
      };
      updateSimple();
      window.addEventListener('scroll', updateSimple, { passive: true });
      return () => window.removeEventListener('scroll', updateSimple);
    }

    const ctx = gsap.context(() => {
      gsap.to(barRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.2,
        },
      });
    });

    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-transparent pointer-events-none"
    >
      <div
        ref={barRef}
        style={{ transform: 'scaleX(0)' }}
        className="h-full w-full origin-left bg-gradient-to-r from-[#00D4FF] via-[#60A5FA] to-[#8B5CF6] shadow-[0_0_12px_rgba(0,212,255,0.75)]"
      />
    </div>
  );
}
