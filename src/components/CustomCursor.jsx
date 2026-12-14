import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [cursorMode, setCursorMode] = useState('default'); // 'default' | 'pointer' | 'project'
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion) {
      setEnabled(false);
      document.documentElement.classList.remove('custom-cursor-enabled');
      return undefined;
    }

    const pointerQuery = window.matchMedia('(pointer: fine) and (hover: hover)');
    const isTouchCapable =
      'ontouchstart' in window && !pointerQuery.matches;

    if (!pointerQuery.matches || isTouchCapable) {
      setEnabled(false);
      document.documentElement.classList.remove('custom-cursor-enabled');
      return undefined;
    }

    setEnabled(true);
    document.documentElement.classList.add('custom-cursor-enabled');

    const handleMediaChange = (event) => {
      if (!event.matches) {
        setEnabled(false);
        document.documentElement.classList.remove('custom-cursor-enabled');
      } else {
        setEnabled(true);
        document.documentElement.classList.add('custom-cursor-enabled');
      }
    };

    if (pointerQuery.addEventListener) {
      pointerQuery.addEventListener('change', handleMediaChange);
    }

    return () => {
      document.documentElement.classList.remove('custom-cursor-enabled');
      if (pointerQuery.removeEventListener) {
        pointerQuery.removeEventListener('change', handleMediaChange);
      }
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

  const ringDimensions =
    cursorMode === 'project'
      ? 'h-16 w-16 border-[#00D4FF]/80 bg-[#00D4FF]/10 shadow-[0_0_28px_rgba(0,212,255,0.4),0_0_40px_rgba(139,92,246,0.3)]'
      : cursorMode === 'pointer'
        ? 'h-12 w-12 border-[#8B5CF6]/80 bg-[#8B5CF6]/10 shadow-[0_0_24px_rgba(139,92,246,0.45)]'
        : 'h-9 w-9 border-[#00D4FF]/55 bg-[#00D4FF]/5 shadow-[0_0_16px_rgba(0,212,255,0.28)]';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[9999] pointer-events-none transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 rounded-full border backdrop-blur-[1px] flex items-center justify-center transition-[width,height,border-color,background-color,box-shadow] duration-200 ease-out ${ringDimensions}`}
      >
        {cursorMode === 'project' && (
          <span className="text-[9px] font-display font-semibold tracking-[0.2em] text-[#F8FAFC]">
            VIEW
          </span>
        )}
      </div>

      <div
        ref={dotRef}
        className={`fixed top-0 left-0 rounded-full bg-[#00D4FF] shadow-[0_0_12px_#00D4FF,0_0_20px_#8B5CF6] transition-transform duration-75 ${
          cursorMode === 'default' ? 'h-2 w-2' : 'h-1.5 w-1.5 bg-[#F8FAFC]'
        }`}
      />
    </div>
  );
}
