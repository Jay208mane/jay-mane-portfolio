import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from './animations/gsapConfig';
import CustomCursor from './components/CustomCursor';
import Footer from './components/Footer';
import MarqueeRibbon from './components/MarqueeRibbon';
import Navigation from './components/Navigation';
import ScrollProgress from './components/ScrollProgress';
import Toast from './components/Toast';
import { useResumeDownload } from './hooks/useResumeDownload';
import About from './sections/About';
import Contact from './sections/Contact';
import GitHubSection from './sections/GitHub';
import Hero from './sections/Hero';
import Journey from './sections/Journey';
import Projects from './sections/Projects';
import Skills from './sections/Skills';

const ThreeDBackground = lazy(() => import('./three/ThreeDBackground'));

export default function App() {
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((payload) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), ...payload });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 5200);
  }, []);

  useEffect(() => {
    const refreshId = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);

    return () => {
      clearTimeout(refreshId);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleDownloadResume = useResumeDownload(showToast);

  return (
    <div className="relative min-h-screen bg-[#09090B] text-[#F5F3EE] overflow-x-clip">
      {/* Lazy-loaded custom GLSL Obsidian & Molten Gold 3D wave backdrop */}
      <Suspense fallback={null}>
        <ThreeDBackground />
      </Suspense>

      {/* Desktop precision cursor */}
      <CustomCursor />

      {/* Ultra-thin molten gold scroll progress hairline */}
      <ScrollProgress />

      {/* Clean 3-zone top navigation */}
      <Navigation onDownloadResume={handleDownloadResume} />

      {/* Editorial Monograph Flow */}
      <main className="relative z-10">
        <Hero onDownloadResume={handleDownloadResume} />
        <MarqueeRibbon />
        <About />
        <Projects />
        <MarqueeRibbon />
        <Skills />
        <Journey />
        <GitHubSection />
        <Contact onNotify={showToast} />
      </main>

      <Footer />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
