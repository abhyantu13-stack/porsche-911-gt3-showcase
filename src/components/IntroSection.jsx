import React, { useState } from 'react';
import CountUpNumber, { CountUpLapTime } from './CountUpNumber';
import ScrollReveal from './ScrollReveal';
import TiltCard3D from './TiltCard3D';

export default function IntroSection() {
  const [activeMedia, setActiveMedia] = useState(null);

  const base = import.meta.env.BASE_URL;
  const mediaData = {
    downforce: {
      type: 'image',
      src: `${base}images/gt3_aero.jpg`,
      title: 'Swan-Neck Downforce Vectoring',
      tag: '160% MORE REAR DOWNFORCE',
    },
    atmospheric: {
      type: 'image',
      src: `${base}images/gt3_engine.jpg`,
      title: '4.0L Atmospheric Boxer Engine',
      tag: '9,000 RPM REDLINE // 502 HP',
    },
    apex: {
      type: 'image',
      src: `${base}images/gt3_hero.jpg`,
      title: 'Apex Drifting & Chassis Dynamics',
      tag: 'DOUBLE-WISHBONE FRONT AXLE',
    },
  };

  const activeInfo = activeMedia ? mediaData[activeMedia] : null;

  return (
    <section id="intro-section" className="bg-transparent px-4 md:px-8 dsk:px-12 py-16 sm:py-24 md:py-40 pointer-events-auto">
      <ScrollReveal>
      <div className="dsk:grid dsk:grid-cols-12 border-y border-[rgba(36,54,63,0.24)] bg-white/80 backdrop-blur-md rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-12 shadow-lg">
        <div className="flex flex-col gap-6 sm:gap-12 py-2 sm:py-8 dsk:col-span-8 dsk:border-r dsk:border-[rgba(36,54,63,0.24)] dsk:pr-16 min-w-0">
          
          <span className="theme-accent-text font-mono text-xs uppercase tracking-widest font-semibold">
            [ 02 // Engineering Philosophy ]
          </span>

          {/* Interactive Word Hover / Tap Text */}
          <div className="relative z-10 font-light text-2xl sm:text-5xl lg:text-6xl leading-tight tracking-tight text-[#24363F]">
            <span>Mastering </span>
            
            {/* Word 1: Downforce */}
            <span
              onMouseEnter={() => setActiveMedia('downforce')}
              onMouseLeave={() => setActiveMedia(null)}
              onClick={() => setActiveMedia((m) => (m === 'downforce' ? null : 'downforce'))}
              className="relative inline-block cursor-pointer font-semibold theme-accent-text underline underline-offset-8 decoration-2 decoration-[var(--accent)]/40 hover:decoration-[var(--accent)] transition-all"
            >
              downforce,
            </span>

            <span> </span>

            {/* Word 2: Atmospheric Power */}
            <span
              onMouseEnter={() => setActiveMedia('atmospheric')}
              onMouseLeave={() => setActiveMedia(null)}
              onClick={() => setActiveMedia((m) => (m === 'atmospheric' ? null : 'atmospheric'))}
              className="relative inline-block cursor-pointer font-semibold theme-accent-text underline underline-offset-8 decoration-2 decoration-[var(--accent)]/40 hover:decoration-[var(--accent)] transition-all"
            >
              atmospheric power,
            </span>

            <span> and </span>

            {/* Word 3: Apex Dynamics */}
            <span
              onMouseEnter={() => setActiveMedia('apex')}
              onMouseLeave={() => setActiveMedia(null)}
              onClick={() => setActiveMedia((m) => (m === 'apex' ? null : 'apex'))}
              className="relative inline-block cursor-pointer font-semibold theme-accent-text underline underline-offset-8 decoration-2 decoration-[var(--accent)]/40 hover:decoration-[var(--accent)] transition-all"
            >
              apex dynamics
            </span>

            <span> before the competition reacts.</span>
          </div>

          {/* Dynamic High-Res Render Reveal Container with 3D Tilt */}
          <TiltCard3D maxTilt={4} className="relative aspect-video w-full max-w-2xl overflow-hidden rounded-xl border border-[rgba(36,54,63,0.2)] bg-black shadow-2xl">
            {activeInfo ? (
              <div className="relative w-full h-full animate-in fade-in zoom-in-95 duration-300">
                <img
                  src={activeInfo.src}
                  alt={activeInfo.title}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 p-6 flex flex-col justify-between">
                  <span className="self-end px-3 py-1 theme-accent-bg font-mono text-[10px] uppercase tracking-widest rounded-full font-bold">
                    {activeInfo.tag}
                  </span>
                  <div>
                    <h4 className="text-white font-sans text-xl font-semibold">{activeInfo.title}</h4>
                    <p className="text-white/70 font-mono text-xs mt-1">Live 3D Spec Inspection</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative w-full h-full">
                <img
                  src={`${base}images/gt3_hero.jpg`}
                  alt="Porsche 911 GT3 Hero"
                  className="w-full h-full object-cover opacity-85 transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-6 flex flex-col justify-end">
                  <span className="theme-accent-text font-mono text-xs uppercase tracking-widest block mb-1 font-bold">
                    [ INTERACTIVE 3D SPEC ]
                  </span>
                  <p className="font-sans text-sm text-white/90">
                    Hover or tap highlighted terms above to inspect high-resolution engineering renders
                  </p>
                </div>
              </div>
            )}
          </TiltCard3D>
        </div>

        {/* Right Info Sidebar — Visible on ALL screens (stacks neatly below render on phones/tablets!) */}
        <div className="flex dsk:col-span-4 flex-col justify-between gap-5 sm:gap-6 pt-6 mt-6 border-t border-[rgba(36,54,63,0.16)] dsk:border-t-0 dsk:mt-0 dsk:p-8 font-mono text-xs text-[rgba(36,54,63,0.8)] min-w-0">
          <div className="space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-[rgba(36,54,63,0.12)]">
              <span className="theme-accent-text font-bold uppercase tracking-widest text-[10px]">
                [ TELEMETRY SPEC ]
              </span>
              <span className="flex items-center gap-1.5 text-[10px] text-neutral-500">
                <span className="w-1.5 h-1.5 rounded-full theme-accent-bg animate-ping" />
                LIVE
              </span>
            </div>

            <div className="border-b border-[rgba(36,54,63,0.15)] pb-4">
              <span className="block text-neutral-500 mb-1 font-semibold">AERODYNAMICS</span>
              <span className="text-sm font-bold text-[#24363F]">Swan-Neck Aluminum Mounts</span>
              <span className="block text-[11px] theme-accent-text font-semibold mt-0.5">
                +<CountUpNumber value={160} suffix="%" /> Rear Downforce
              </span>
            </div>

            <div className="border-b border-[rgba(36,54,63,0.15)] pb-4">
              <span className="block text-neutral-500 mb-1 font-semibold">CHASSIS</span>
              <span className="text-sm font-bold text-[#24363F]">Double Wishbone Front Axle</span>
              <span className="block text-[11px] text-neutral-500 mt-0.5">
                <CountUpNumber value={2.0} decimals={1} suffix="°" /> Active Rear-Axle Steer
              </span>
            </div>

            <div className="border-b border-[rgba(36,54,63,0.15)] pb-4">
              <span className="block text-neutral-500 mb-1 font-semibold">BRAKES</span>
              <span className="text-sm font-bold text-[#24363F]">
                <CountUpNumber value={408} suffix="mm" /> PCCB Carbon Ceramic
              </span>
            </div>

            <div className="border-b border-[rgba(36,54,63,0.15)] pb-4">
              <span className="block text-neutral-500 mb-1 font-semibold">TRANSMISSION & REDLINE</span>
              <span className="text-sm font-bold text-[#24363F]">
                <CountUpNumber value={7} />-Speed PDK • <CountUpNumber value={9000} suffix=" RPM" />
              </span>
            </div>

            {/* Key Ratio Strip */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3 bg-white/90 border border-[rgba(36,54,63,0.12)] rounded-xl">
                <span className="text-[9px] text-neutral-400 block mb-0.5">POWER / WEIGHT</span>
                <span className="text-lg font-bold text-[#24363F]">
                  <CountUpNumber value={2.8} decimals={1} suffix=" kg/HP" />
                </span>
              </div>
              <div className="p-3 bg-white/90 border border-[rgba(36,54,63,0.12)] rounded-xl">
                <span className="text-[9px] text-neutral-400 block mb-0.5">TOP SPEED</span>
                <span className="text-lg font-bold theme-accent-text">
                  <CountUpNumber value={318} suffix=" km/h" />
                </span>
              </div>
            </div>

            {/* Visual Weight Balance Gauge */}
            <div className="p-3.5 bg-white/90 border border-[rgba(36,54,63,0.12)] rounded-xl space-y-2">
              <div className="flex justify-between text-[10px] font-semibold">
                <span>FRONT <CountUpNumber value={38} suffix="%" /></span>
                <span>REAR <CountUpNumber value={62} suffix="%" /></span>
              </div>
              <div className="w-full h-2 rounded-full bg-[rgba(36,54,63,0.10)] overflow-hidden flex">
                <div className="h-full bg-[#24363F]" style={{ width: '38%' }} />
                <div className="h-full theme-accent-bg" style={{ width: '62%' }} />
              </div>
              <span className="text-[9px] text-neutral-400 block tracking-wider">CHASSIS WEIGHT DISTRIBUTION</span>
            </div>
          </div>

          <TiltCard3D maxTilt={4} className="p-4 bg-white border border-[rgba(36,54,63,0.15)] rounded-xl shadow-sm">
            <span className="theme-accent-text font-bold block mb-1">NÜRBURGRING NORDSCHLEIFE</span>
            <p className="font-sans text-xs text-[rgba(36,54,63,0.85)] font-medium">
              Sub-7 minute lap time:{' '}
              <CountUpLapTime minutes={6} seconds={55.34} className="font-mono font-bold text-[#24363F]" /> min achieved on{' '}
              <CountUpNumber value={20.8} decimals={1} suffix=" km" /> layout.
            </p>
          </TiltCard3D>
        </div>
      </div>
      </ScrollReveal>
    </section>
  );
}
