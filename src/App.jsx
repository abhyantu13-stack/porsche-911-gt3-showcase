import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Lenis from 'lenis';

import Preloader from './components/Preloader';
import CarCanvas3D from './components/CarCanvas3D';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import IntroSection from './components/IntroSection';
import GearSection from './components/GearSection';
import CarLockSection from './components/CarLockSection';
import SolutionsSection from './components/SolutionsSection';
import CapabilitiesSection from './components/CapabilitiesSection';
import SoftwareSection from './components/SoftwareSection';
import LandingSection from './components/LandingSection';
import { getResolvedTheme } from './utils/themeConfig';

export default function App() {
  const [activeTheme, setActiveTheme] = useState('green'); // Acid Green vs Pyro Red package
  const [activeColor, setActiveColor] = useState('#F2F4F5'); // Carrera White default
  const [accentSource, setAccentSource] = useState('package'); // 'paint' | 'package'
  const [scanMode, setScanMode] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [manualCamView, setManualCamView] = useState(null);
  const [driftTrigger, setDriftTrigger] = useState(0);
  const [introReady, setIntroReady] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  const lenisRef = useRef(null);
  const manualCamViewRef = useRef(null);
  const lastManualSelectTimeRef = useRef(0);

  const handleSetManualCamView = useCallback((viewOrUpdater) => {
    setManualCamView((prev) => {
      const next = typeof viewOrUpdater === 'function' ? viewOrUpdater(prev) : viewOrUpdater;
      manualCamViewRef.current = next;
      if (next !== null) {
        lastManualSelectTimeRef.current = performance.now();
      }
      return next;
    });
  }, []);

  const handleModelLoaded = useCallback(() => {
    setModelLoaded(true);
    setLoadProgress(100);
  }, []);

  const handleLoadProgress = useCallback((pct) => {
    setLoadProgress((prev) => (pct > prev ? pct : prev));
  }, []);

  const handleSelectColor = useCallback((hex) => {
    setActiveColor(hex);
    setAccentSource('paint');
  }, []);

  const handleSelectTheme = useCallback((pkg) => {
    setActiveTheme(pkg);
    setAccentSource('package');
  }, []);

  const resolvedTheme = useMemo(() => {
    const base = getResolvedTheme(activeColor, activeTheme);
    if (accentSource === 'package') {
      const pkgHex = activeTheme === 'green' ? '#70B82D' : '#D5001C';
      const pkgText = activeTheme === 'green' ? '#589620' : '#C20019';
      const pkgSoft = activeTheme === 'green' ? 'rgba(112, 184, 45, 0.12)' : 'rgba(213, 0, 28, 0.10)';
      const pkgGlow = activeTheme === 'green' ? 'rgba(112, 184, 45, 0.10)' : 'rgba(213, 0, 28, 0.10)';
      return {
        ...base,
        accent: pkgHex,
        accentText: pkgText,
        accentSoft: pkgSoft,
        accentFg: '#FFFFFF',
        caliper: pkgHex,
        glow: pkgGlow,
      };
    }
    return base;
  }, [activeColor, activeTheme, accentSource]);

  // Keep body/document root CSS variables synced for scrollbars, ::selection, and smooth tinting
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent', resolvedTheme.accent);
    root.style.setProperty('--accent-text', resolvedTheme.accentText);
    root.style.setProperty('--accent-soft', resolvedTheme.accentSoft);
    root.style.setProperty('--accent-fg', resolvedTheme.accentFg);
    root.style.setProperty('--page-bg', resolvedTheme.pageBg);
    root.style.setProperty('--page-glow', resolvedTheme.glow);
  }, [resolvedTheme]);

  const handleRevealStart = useCallback(() => {
    setIntroReady(true);
  }, []);

  const handleReplayDrift = useCallback(() => {
    // Clear Scan & manual camera preset so the drift plays completely clean and unobstructed
    setScanMode(false);
    handleSetManualCamView(null);
    if (window.scrollY > 40) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 0.7 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
    setDriftTrigger((prev) => prev + 1);
  }, [handleSetManualCamView]);

  // Initialize Lenis Smooth Scroll & track progress — automatically resuming scroll camera after inspecting
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let lastY = window.scrollY;

    const handleScroll = () => {
      const y = window.scrollY;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = Math.max(0, Math.min(1, y / totalHeight));
        setScrollProgress(progress);
      }

      // If user scrolls after clicking a manual camera preset, seamlessly hand camera back to scroll!
      if (
        manualCamViewRef.current !== null &&
        Math.abs(y - lastY) > 10 &&
        performance.now() - lastManualSelectTimeRef.current > 220
      ) {
        manualCamViewRef.current = null;
        setManualCamView(null);
      }
      lastY = y;
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <div
      className="relative min-h-screen text-[#24363F] font-sans transition-colors duration-500"
      style={{ backgroundColor: resolvedTheme.pageBg }}
    >
      {/* Dynamic Studio Ambient Halo synced to active car paint */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 68% 58% at 50% 54%, ${resolvedTheme.glow} 0%, transparent 72%)`,
        }}
      />

      {/* Porsche GT3 Tachometer / Accelerometer Loading Screen & Curtain Reveal */}
      <Preloader
        modelLoaded={modelLoaded}
        loadProgress={loadProgress}
        onRevealStart={handleRevealStart}
      />

      {/* 3D WebGL Fixed Canvas Layer */}
      <CarCanvas3D
        activeTheme={activeTheme}
        activeColor={activeColor}
        resolvedTheme={resolvedTheme}
        scanMode={scanMode}
        setScanMode={setScanMode}
        scrollProgress={scrollProgress}
        manualCamView={manualCamView}
        setManualCamView={handleSetManualCamView}
        driftTrigger={driftTrigger}
        onReplayDrift={handleReplayDrift}
        introReady={introReady}
        onModelLoaded={handleModelLoaded}
        onLoadProgress={handleLoadProgress}
      />

      {/* Navigation Header */}
      <Navbar
        activeColor={activeColor}
        setActiveColor={handleSelectColor}
        scanMode={scanMode}
        setScanMode={setScanMode}
        resolvedTheme={resolvedTheme}
        scrollProgress={scrollProgress}
      />

      {/* Main Content Sections */}
      <main className="relative z-20 pointer-events-none">
        <HeroSection
          activeTheme={activeTheme}
          setActiveTheme={handleSelectTheme}
          activeColor={activeColor}
          setActiveColor={handleSelectColor}
          resolvedTheme={resolvedTheme}
        />
        <IntroSection />
        <GearSection />
        <CarLockSection scrollProgress={scrollProgress} />
        <SolutionsSection />
        <CapabilitiesSection />
        <SoftwareSection />
        <LandingSection />
      </main>
    </div>
  );
}
