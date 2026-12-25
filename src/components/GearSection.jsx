import React from 'react';
import { Cpu, Zap, Activity } from 'lucide-react';
import CountUpNumber from './CountUpNumber';
import ScrollReveal from './ScrollReveal';
import TiltCard3D from './TiltCard3D';

export default function GearSection() {
  return (
    <section id="gear" className="bg-transparent px-4 md:px-8 dsk:px-12 py-16 sm:py-24 border-t border-[rgba(36,54,63,0.24)] pointer-events-auto">
      <ScrollReveal>
      <div className="bg-white/75 backdrop-blur-md rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-12 border border-[rgba(36,54,63,0.15)] shadow-lg overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-start justify-between pb-8 sm:pb-12 w-full max-lg:flex-col max-lg:gap-4">
          <div>
            <span className="theme-accent-text font-mono text-xs uppercase tracking-widest block mb-2 font-semibold">
              [ 03 // Engine & Gear ]
            </span>
            <h2 className="font-light text-4xl sm:text-7xl lg:text-[120px] leading-none tracking-tight text-[#24363F]">
              Powertrain
            </h2>
          </div>
          
          <div className="border border-[rgba(36,54,63,0.24)] flex items-center justify-center px-4 h-9 rounded-full shrink-0 bg-white">
            <span className="text-[rgba(36,54,63,0.64)] text-sm font-mono leading-none">03</span>
          </div>
        </div>

        {/* Main Spec Grid */}
        <div className="grid grid-cols-12 gap-8 items-start">
          <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <div className="size-2 theme-accent-bg rounded-full animate-ping" />
              <span className="font-mono text-xs text-[rgba(36,54,63,0.8)] uppercase tracking-widest font-semibold">
                ENGINE ARCHITECTURE
              </span>
            </div>

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[rgba(36,54,63,0.2)] shadow-md group">
              <img
                src={`${import.meta.env.BASE_URL}images/gt3_engine.jpg`}
                alt="Porsche 911 GT3 4.0L Boxer Engine"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-4 flex flex-col justify-end">
                <span className="font-mono text-[10px] theme-accent-text uppercase tracking-widest font-bold">
                  [ 4.0L ATMOSPHERIC FLAT-6 ]
                </span>
                <span className="text-white font-sans text-sm font-semibold">9,000 RPM Motorsport Engine</span>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-8 space-y-8">
            <p className="font-sans font-light text-2xl sm:text-3xl lg:text-4xl leading-relaxed text-[#24363F]">
              Engineered around the <span className="font-semibold theme-accent-text"><CountUpNumber value={4.0} decimals={1} />-Liter Naturally Aspirated Boxer</span> engine. Our motor delivers direct throttle feedback with <CountUpNumber value={6} duration={900} /> individual throttle valves, revving up to <span className="font-semibold"><CountUpNumber value={9000} suffix=" RPM" /></span> without turbo lag.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-[rgba(36,54,63,0.15)]">
              <TiltCard3D maxTilt={5} className="p-6 bg-white/90 border border-[rgba(36,54,63,0.12)] rounded-xl space-y-2 shadow-sm">
                <Zap className="w-5 h-5 theme-accent-text" />
                <span className="block font-mono text-xs text-neutral-500 font-semibold">VALVETRAIN</span>
                <span className="block font-sans font-bold text-lg text-[#24363F]">Rigid Valve Drive</span>
                <p className="text-xs text-[rgba(36,54,63,0.7)] font-mono">No hydraulic clearance lookup; solid rocker arms direct to camshafts.</p>
              </TiltCard3D>

              <TiltCard3D maxTilt={5} className="p-6 bg-white/90 border border-[rgba(36,54,63,0.12)] rounded-xl space-y-2 shadow-sm">
                <Cpu className="w-5 h-5 theme-accent-text" />
                <span className="block font-mono text-xs text-neutral-500 font-semibold">OIL SYSTEM</span>
                <span className="block font-sans font-bold text-lg text-[#24363F]">Dry Sump Lubrication</span>
                <p className="text-xs text-[rgba(36,54,63,0.7)] font-mono">Separate oil tank with <CountUpNumber value={7} duration={900} /> suction stages for high G-force cornering.</p>
              </TiltCard3D>

              <TiltCard3D maxTilt={5} className="p-6 bg-white/90 border border-[rgba(36,54,63,0.12)] rounded-xl space-y-2 shadow-sm">
                <Activity className="w-5 h-5 theme-accent-text" />
                <span className="block font-mono text-xs text-neutral-500 font-semibold">EXHAUST</span>
                <span className="block font-sans font-bold text-lg text-[#24363F]">Lightweight Stainless</span>
                <p className="text-xs text-[rgba(36,54,63,0.7)] font-mono">Central twin tailpipes with electric stereo exhaust flaps.</p>
              </TiltCard3D>
            </div>
          </div>
        </div>
      </div>
      </ScrollReveal>
    </section>
  );
}
