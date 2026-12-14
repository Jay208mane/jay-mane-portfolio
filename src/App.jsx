import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from './animations/gsapConfig';
import CustomCursor from './components/CustomCursor';
import Footer from './components/Footer';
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
    <div className="relative min-h-screen bg-[#070B14] text-[#F8FAFC] overflow-x-clip">
      {/* Lazy-loaded 3D interactive backdrop */}
      <Suspense fallback={null}>
        <ThreeDBackground />
      </Suspense>

      {/* Desktop custom cursor */}
      <CustomCursor />

      {/* Top scroll progress indicator */}
      <ScrollProgress />

      {/* Sticky glassmorphism navigation */}
      <Navigation onDownloadResume={handleDownloadResume} />

      {/* Main portfolio flow */}
      <main className="relative z-10">
        <Hero onDownloadResume={handleDownloadResume} />
        <About />
        <Skills />
        <Projects />
        <Journey />
        <GitHubSection />
        <Contact onNotify={showToast} />
      </main>

      <Footer />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
