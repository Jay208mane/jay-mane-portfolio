import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [cursorMode, setCursorMode] = useState('default');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion) {
      setEnabled(false);
      document.documentElement.classList.remove('custom-cursor-enabled');
      return undefined;
    }

    const pointerQuery = window.matchMedia('(pointer: fine) and (hover: hover)');
    const isTouchOnly = 'ontouchstart' in window && !pointerQuery.matches;

    if (!pointerQuery.matches || isTouchOnly) {
      setEnabled(false);
      document.documentElement.classList.remove('custom-cursor-enabled');
      return undefined;
    }

    setEnabled(true);
    document.documentElement.classList.add('custom-cursor-enabled');

    const handleMediaChange = (event) => {
      setEnabled(event.matches);
      document.documentElement.classList.toggle('custom-cursor-enabled', event.matches);
    };

    pointerQuery.addEventListener?.('change', handleMediaChange);

    return () => {
      document.documentElement.classList.remove('custom-cursor-enabled');
      pointerQuery.removeEventListener?.('change', handleMediaChange);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!enabled) return undefined;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { x: target.x, y: target.y };
    let frameId = null;

    const handleMouseMove = (event) => {
      target.x = event.clientX;
      target.y = event.clientY;
      setVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`;
      }

      const el = event.target;
      if (el instanceof Element) {
        if (el.closest('[data-cursor="project"]')) {
          setCursorMode('project');
        } else if (
          el.closest('a, button, [role="button"], input, textarea, [data-cursor="pointer"]')
        ) {
          setCursorMode('pointer');
        } else {
          setCursorMode('default');
        }
      }
    };

    const handleMouseLeave = () => setVisible(false);
    const handleTouchStart = () => {
      setEnabled(false);
      document.documentElement.classList.remove('custom-cursor-enabled');
    };

    const animateRing = () => {
      ringPos.x += (target.x - ringPos.x) * 0.16;
      ringPos.y += (target.y - ringPos.y) * 0.16;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
      }
      frameId = window.requestAnimationFrame(animateRing);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('touchstart', handleTouchStart, { passive: true, once: true });
    frameId = window.requestAnimationFrame(animateRing);

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('touchstart', handleTouchStart);
    };
  }, [enabled]);

  if (!enabled) return null;

  const ringClass =
    cursorMode === 'project'
      ? 'h-16 w-16 border-[#F59E0B] bg-[#F59E0B]/15'
      : cursorMode === 'pointer'
        ? 'h-11 w-11 border-[#F5F3EE]/70 bg-[#F5F3EE]/5'
        : 'h-8 w-8 border-[#F5F3EE]/30 bg-transparent';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[9999] pointer-events-none transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 rounded-full border flex items-center justify-center transition-[width,height,border-color,background-color] duration-200 ease-out ${ringClass}`}
      >
        {cursorMode === 'project' && (
          <span className="font-mono text-[9px] font-medium tracking-[0.14em] text-[#F5F3EE]">
            VIEW
          </span>
        )}
      </div>

      <div
        ref={dotRef}
        className={`fixed top-0 left-0 rounded-full transition-colors duration-150 ${
          cursorMode === 'default'
            ? 'h-1.5 w-1.5 bg-[#F59E0B]'
            : 'h-1 w-1 bg-[#F5F3EE]'
        }`}
      />
    </div>
  );
}
