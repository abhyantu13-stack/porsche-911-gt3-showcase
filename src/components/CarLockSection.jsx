import React from 'react';
import CountUpNumber from './CountUpNumber';
import ScrollReveal from './ScrollReveal';
import TiltCard3D from './TiltCard3D';

export default function CarLockSection({ scrollProgress }) {
  const rotationDeg = (scrollProgress || 0) * 180;

  return (
    <section
      id="car-lock"
      className="relative bg-transparent px-4 md:px-8 dsk:px-12 py-24 min-h-[90vh] flex flex-col justify-center border-t border-[rgba(36,54,63,0.24)] overflow-hidden pointer-events-auto"
    >
      {/* SVG Arc HUD Target Overlay (Revealing 3D Car inside radar arc) */}
      <div className="relative max-w-5xl mx-auto w-full flex flex-col items-center">
        <svg
          id="car-dome-arc"
          width="954"
          height="477"
          viewBox="0 0 954 477"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="pointer-events-none w-full max-w-3xl h-auto transition-transform duration-150 opacity-90"
          style={{
            transformOrigin: '50% 100%',
            transform: `scale(${0.96 + Math.sin(rotationDeg * Math.PI / 180) * 0.04})`,
          }}
        >
          <path
            d="M0.5 477 A 476.5 476.5 0 0 1 477 0.5"
            stroke="#24363F"
            strokeOpacity="0.3"
            strokeWidth="1.5"
            strokeDasharray="8 6"
          />
          <path
            d="M953.5 477 A 476.5 476.5 0 0 0 477 0.5"
            stroke="#24363F"
            strokeOpacity="0.3"
            strokeWidth="1.5"
            strokeDasharray="8 6"
          />
          <circle
            cx="477"
            cy="477"
            r="410"
            stroke="var(--accent)"
            strokeOpacity="0.4"
            strokeWidth="2"
            strokeDasharray="2 12"
          />
          <line x1="477" y1="40" x2="477" y2="10" stroke="var(--accent)" strokeWidth="2.5" />
          <line x1="10" y1="477" x2="40" y2="477" stroke="#24363F" strokeWidth="2" />
          <line x1="944" y1="477" x2="914" y2="477" stroke="#24363F" strokeWidth="2" />
        </svg>

        {/* Floating Telemetry Tag Badge */}
        <div className="absolute top-1/4 flex flex-col items-center px-2">
          <div className="px-3 sm:px-4 py-1 sm:py-1.5 bg-white/85 backdrop-blur-md border border-[rgba(36,54,63,0.2)] rounded-full shadow-sm flex items-center gap-2 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full theme-accent-bg animate-ping shrink-0" />
            <span className="font-mono text-[10px] sm:text-xs text-[#24363F] uppercase tracking-widest font-semibold">
              [ GT3 TELEMETRY LOCK ]
            </span>
          </div>
        </div>

        {/* 4 Key Stat Metrics Grid (2x2 on phones, 4x1 on desktop) with scroll-triggered counting */}
        <ScrollReveal className="w-full" delay={80}>
        <TiltCard3D maxTilt={3} className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 w-full border-t border-b border-[rgba(36,54,63,0.24)] my-8 sm:my-10 bg-white/80 backdrop-blur-md rounded-2xl p-4 sm:p-6 md:p-8 shadow-lg">
          
          <div className="flex flex-col items-center justify-center p-3 sm:p-4 border-r border-b md:border-b-0 border-[rgba(36,54,63,0.15)]">
            <span className="text-2xl sm:text-4xl lg:text-5xl tracking-tight text-[#24363F] font-semibold whitespace-nowrap">
              <CountUpNumber value={502} suffix=" HP" duration={1300} />
            </span>
            <span className="font-mono text-[9px] sm:text-[11px] text-[rgba(36,54,63,0.7)] uppercase tracking-widest mt-1.5 sm:mt-2 font-medium whitespace-nowrap">
              [ MAX POWER ]
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-3 sm:p-4 md:border-r border-b md:border-b-0 border-[rgba(36,54,63,0.15)]">
            <span className="text-2xl sm:text-4xl lg:text-5xl tracking-tight theme-accent-text font-semibold whitespace-nowrap">
              <CountUpNumber value={3.2} decimals={1} suffix=" s" duration={1100} />
            </span>
            <span className="font-mono text-[9px] sm:text-[11px] text-[rgba(36,54,63,0.7)] uppercase tracking-widest mt-1.5 sm:mt-2 font-medium whitespace-nowrap">
              [ 0–100 KM/H ]
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-3 sm:p-4 border-r border-[rgba(36,54,63,0.15)]">
            <span className="text-2xl sm:text-4xl lg:text-5xl tracking-tight text-[#24363F] font-semibold whitespace-nowrap">
              <CountUpNumber value={9000} duration={1500} />
            </span>
            <span className="font-mono text-[9px] sm:text-[11px] text-[rgba(36,54,63,0.7)] uppercase tracking-widest mt-1.5 sm:mt-2 font-medium whitespace-nowrap">
              [ MAX RPM ]
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-3 sm:p-4">
            <span className="text-2xl sm:text-4xl lg:text-5xl tracking-tight text-[#24363F] font-semibold whitespace-nowrap">
              <CountUpNumber value={318} suffix=" km/h" duration={1400} />
            </span>
            <span className="font-mono text-[9px] sm:text-[11px] text-[rgba(36,54,63,0.7)] uppercase tracking-widest mt-1.5 sm:mt-2 font-medium whitespace-nowrap">
              [ TOP SPEED ]
            </span>
          </div>

        </TiltCard3D>
        </ScrollReveal>
      </div>
    </section>
  );
}
