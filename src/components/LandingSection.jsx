import React from 'react';
import { ArrowUp, Award } from 'lucide-react';
import CountUpNumber from './CountUpNumber';

export default function LandingSection() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="landing-section" className="bg-white/80 backdrop-blur-md px-4 md:px-8 dsk:px-12 pt-16 pb-28 border-t border-[rgba(36,54,63,0.24)] pointer-events-auto">
      <div className="flex flex-col md:flex-row items-center justify-between gap-8 pb-12 border-b border-[rgba(36,54,63,0.15)]">
        
        {/* Left Stamp Badge */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full border border-[rgba(36,54,63,0.24)] flex items-center justify-center bg-white shadow-sm">
            <Award className="w-6 h-6 theme-accent-text" />
          </div>
          <div>
            <span className="font-mono text-xs text-[#24363F] uppercase tracking-widest font-semibold block">
              [ PORSCHE MOTORSPORT ARCHITECTURE ]
            </span>
            <span className="text-xs text-[rgba(36,54,63,0.6)] font-mono">
              Designed & Built with Three.js, WebGL & GSAP
            </span>
          </div>
        </div>

        {/* Back to top button */}
        <button
          onClick={scrollToTop}
          className="flex items-center gap-2 px-6 py-3 bg-white border border-[rgba(36,54,63,0.2)] hover:border-[var(--accent)] rounded-full text-xs font-mono uppercase tracking-wider text-[#24363F] shadow-sm transition-all group cursor-pointer"
        >
          <span>Back to Top</span>
          <ArrowUp className="w-4 h-4 text-[#24363F] group-hover:-translate-y-1 transition-transform" />
        </button>
      </div>

      {/* Ticker Badges Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-8 text-xs font-mono text-[rgba(36,54,63,0.5)]">
        <span>[ 911 GT3 ] // <CountUpNumber value={992} useGrouping={false} /> GENERATION</span>
        <span>[ <CountUpNumber value={4.0} decimals={1} suffix="L" /> FLAT-6 ] // <CountUpNumber value={9000} suffix=" RPM" /></span>
        <span>[ <CountUpNumber value={502} suffix=" HP" /> ] // <CountUpNumber value={470} suffix=" NM" /></span>
        <span>© {new Date().getFullYear()} 911 GT3 SHOWCASE</span>
      </div>
    </footer>
  );
}
