import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import CountUpNumber, { CountUpLapTime } from './CountUpNumber';
import TiltCard3D from './TiltCard3D';

export default function HeroSection({
  activeTheme,
  setActiveTheme,
  activeColor,
  setActiveColor,
  resolvedTheme,
}) {
  const canvasRef = useRef(null);
  const [unblurred, setUnblurred] = useState(false);

  const mobileColorOptions = [
    { name: 'Carrera White', hex: '#F2F4F5' },
    { name: 'Guards Red', hex: '#D5001C' },
    { name: 'Shark Blue', hex: '#0055A5' },
    { name: 'Racing Yellow', hex: '#FFCC00' },
    { name: 'GT Silver', hex: '#B2B7BB' },
    { name: 'Python Green', hex: '#00853D' },
    { name: 'Satin Black', hex: '#1C1E20' },
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      setUnblurred(true);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // Micro wheel icon animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frameId;
    let angle = 0;

    const render = () => {
      angle += 0.04;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = 9;

      ctx.strokeStyle = '#191919';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      for (let i = 0; i < 5; i++) {
        const rad = (i * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(rad) * radius, Math.sin(rad) * radius);
        ctx.stroke();
      }
      ctx.restore();

      frameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(frameId);
  }, []);

  const themeAccent = resolvedTheme?.accent || (activeTheme === 'green' ? '#70B82D' : '#D5001C');
  const themeAccentText = resolvedTheme?.accentText || themeAccent;

  // Real performance package specs — Acid Green (Weissach Aero) vs Pyro Red (Clubsport Track Attack)
  const pkg =
    activeTheme === 'red'
      ? {
          label: 'CLUBSPORT TRACK',
          weight: 1418,
          topSpeed: 302,
          downforce: 890,
          lapMin: 6,
          lapSec: 42.11,
          note: 'High-downforce wing rake • Pyro Red calipers • Glow & trim',
        }
      : {
          label: 'WEISSACH SPEC',
          weight: 1450,
          topSpeed: 296,
          downforce: 860,
          lapMin: 6,
          lapSec: 44.848,
          note: 'Balanced DRS aero • Acid Green calipers • Glow & trim',
        };

  return (
    <section id="hero" className="relative flex h-[100dvh] min-h-[600px] flex-col overflow-hidden bg-transparent px-4 md:px-8 dsk:px-10 pt-14 sm:pt-16 pb-20 sm:pb-20">
      
      {/* HUGE ARCHITECTURAL BACKGROUND TYPOGRAPHY "PORSCHE" (Subtle Watermark) */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0">
        <h1 className="font-extrabold text-[22vw] lg:text-[20vw] leading-none text-[#191919]/[0.045] tracking-tighter uppercase font-sans transform -rotate-6 translate-y-2">
          PORSCHE
        </h1>
      </div>

      {/* CAD BLUEPRINT OVERLAY LINES & TECHNICAL CROSSHAIRS */}
      <div className="absolute inset-0 pointer-events-none z-0 opacity-15 select-none overflow-hidden">
        <div className="absolute top-[24%] left-0 right-0 h-px border-b border-dashed border-[#191919]" />
        <div className="absolute bottom-[22%] left-0 right-0 h-px border-b border-dashed border-[#191919]" />
        <div className="hidden md:block absolute top-[22.5%] left-10 font-mono text-[10px] text-[#191919] tracking-widest">
          ├─ LENGTH: 4,572 MM ─┤
        </div>
        <div className="hidden md:block absolute top-[22.5%] right-10 font-mono text-[10px] text-[#191919] tracking-widest">
          ├─ WHEELBASE: 2,457 MM ─┤
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[440px] sm:h-[440px] lg:w-[520px] lg:h-[520px] rounded-full border border-dashed border-[#191919]/40" />
      </div>

      {/* MAIN HERO CONTENT */}
      <div className="relative min-h-0 flex-1 flex flex-col justify-between py-2 sm:py-4 z-20 pointer-events-none">
        
        {/* Top Header Specs Banner */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 font-mono text-xs text-[#24363F] pt-1.5 sm:pt-2 pointer-events-none">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 select-none min-w-0">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full animate-ping shrink-0" style={{ backgroundColor: themeAccent }} />
              <span className="font-bold tracking-widest uppercase text-[10px] sm:text-sm whitespace-nowrap">
                911 GT3 RS{' '}
                <span className="transition-colors duration-300" style={{ color: themeAccentText }}>
                  // <span className="hidden sm:inline">{pkg.label}</span>
                  <span className="sm:hidden">{activeTheme === 'red' ? 'TRACK' : 'WEISSACH'}</span>
                </span>
              </span>
            </div>

            {/* Mobile compact paint swatch bar right next to title */}
            {setActiveColor && (
              <div className="flex lg:hidden items-center gap-1 sm:gap-1.5 bg-white/85 backdrop-blur-md px-1.5 sm:px-2 py-1 rounded-full border border-[rgba(36,54,63,0.14)] shadow-sm pointer-events-auto shrink-0">
                {mobileColorOptions.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setActiveColor(c.hex)}
                    className={`w-3.5 h-3.5 rounded-full border border-black/20 transition-transform cursor-pointer ${
                      activeColor === c.hex ? 'scale-110 ring-2 ring-[#191919]' : ''
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                    aria-label={c.name}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Theme Package Switcher — Real 3D Aero, Caliper, Underglow & Spec Editions */}
          <div className="self-start lg:self-auto flex flex-col lg:items-end gap-1 pointer-events-auto">
            <div className="flex items-center gap-1 bg-white/85 backdrop-blur-md p-1 rounded-full border border-[rgba(36,54,63,0.15)] shadow-sm">
              <span className="text-[9px] sm:text-[10px] text-neutral-400 px-1.5 sm:px-2 uppercase tracking-wider">Aero Pack:</span>
              <button
                onClick={() => setActiveTheme('green')}
                className={`px-2.5 sm:px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase transition-all cursor-pointer ${
                  activeTheme === 'green' ? 'bg-[#70B82D] text-white shadow-sm' : 'text-[#24363F] hover:bg-neutral-100'
                }`}
              >
                Acid Green
              </button>
              <button
                onClick={() => setActiveTheme('red')}
                className={`px-2.5 sm:px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase transition-all cursor-pointer ${
                  activeTheme === 'red' ? 'bg-[#D5001C] text-white shadow-md' : 'text-[#24363F] hover:bg-neutral-100'
                }`}
              >
                Pyro Red
              </button>
            </div>
            <span className="hidden lg:block font-mono text-[9px] tracking-wider text-[rgba(36,54,63,0.55)] pr-2">
              {pkg.note}
            </span>
          </div>
        </div>

        {/* Desktop Middle Spec Cards flanking wide clear center stage; Mobile stays OPEN for full 3D car! */}
        <div className="grid grid-cols-12 items-center my-auto gap-4 flex-1 lg:flex-none min-h-0">
          {/* Desktop Left Vertical Technical Spec Card with 3D Tilt & Animated Counters */}
          <TiltCard3D className="hidden lg:block lg:col-span-3 space-y-3.5 bg-white/80 backdrop-blur-md p-5 rounded-2xl border border-[rgba(36,54,63,0.14)] shadow-lg max-w-[290px] pointer-events-auto">
            <div className="border-b border-[rgba(36,54,63,0.12)] pb-2.5">
              <span className="text-[10px] font-mono text-neutral-400 block mb-0.5">ENGINE</span>
              <span className="text-xl font-bold font-sans text-[#24363F] flex items-baseline gap-2">
                <CountUpNumber value={4.0} decimals={1} suffix="L" />
                <span className="text-[11px] font-mono font-normal text-neutral-500">FLAT-SIX</span>
              </span>
            </div>

            <div className="border-b border-[rgba(36,54,63,0.12)] pb-2.5">
              <span className="text-[10px] font-mono text-neutral-400 block mb-0.5">OUTPUT POWER</span>
              <span className="text-2xl font-bold font-sans flex items-baseline gap-2 transition-colors duration-300" style={{ color: themeAccentText }}>
                <CountUpNumber value={525} />
                <span className="text-[11px] font-mono font-normal text-neutral-500">HP (386 KW)</span>
              </span>
            </div>

            <div className="border-b border-[rgba(36,54,63,0.12)] pb-2.5">
              <span className="text-[10px] font-mono text-neutral-400 block mb-0.5">CURB WEIGHT</span>
              <span className="text-xl font-bold font-sans text-[#24363F] flex items-baseline gap-2">
                <CountUpNumber value={pkg.weight} duration={800} />
                <span className="text-[11px] font-mono font-normal text-neutral-500">KG</span>
              </span>
            </div>

            <div className="flex justify-between items-center pt-0.5 font-mono text-[11px]">
              <div>
                <span className="text-neutral-400 block text-[9px]">0-100 KM/H</span>
                <span className="font-bold text-[#24363F]">
                  <CountUpNumber value={3.2} decimals={1} suffix=" S" />
                </span>
              </div>
              <div className="w-px h-5 bg-neutral-200" />
              <div>
                <span className="text-neutral-400 block text-[9px]">TOP SPEED</span>
                <span className="font-bold text-[#24363F]">
                  <CountUpNumber value={pkg.topSpeed} duration={850} suffix=" KM/H" />
                </span>
              </div>
              <div className="w-px h-5 bg-neutral-200" />
              <div>
                <span className="text-neutral-400 block text-[9px]">DOWNFORCE</span>
                <span className="font-bold transition-colors duration-300" style={{ color: themeAccentText }}>
                  <CountUpNumber value={pkg.downforce} duration={850} suffix=" KG" />
                </span>
              </div>
            </div>
          </TiltCard3D>

          {/* Wide Center Clear Stage for 3D Porsche 911 Model (passes clicks/touches straight to WebGL drag!) */}
          <div className="col-span-12 lg:col-span-6 pointer-events-none" />

          {/* Desktop Right Text Headline & Tagline with 3D Tilt */}
          <div className="hidden lg:flex lg:col-span-3 flex-col items-end text-right space-y-3 pointer-events-auto">
            <span className="inline-block px-3 py-1 bg-white/90 border border-[rgba(36,54,63,0.15)] rounded-full text-[10px] font-mono font-semibold uppercase tracking-widest text-[#24363F]">
              ENGINEERED TO PERFECTION
            </span>

            <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight text-[#24363F] leading-[0.95] uppercase font-sans">
              911 GT3 RS
            </h1>

            <TiltCard3D className="bg-white/80 backdrop-blur-md p-4 rounded-xl border border-[rgba(36,54,63,0.12)] max-w-[290px] shadow-md">
              <p className="text-xs xl:text-sm text-[rgba(36,54,63,0.8)] font-light leading-relaxed">
                Track-bred. Engineered without compromise. Active aerodynamics and peak naturally aspirated flat-six performance.
              </p>
            </TiltCard3D>
          </div>
        </div>

        {/* Mobile Compact Full-Spec Card (ALL desktop stats visible cleanly BELOW the 3D Porsche!) */}
        <div className="lg:hidden mb-2 sm:mb-2.5 bg-white/85 backdrop-blur-md px-2 sm:px-3 py-1.5 sm:py-2 rounded-2xl border border-[rgba(36,54,63,0.14)] shadow-md pointer-events-auto font-mono text-center space-y-1.5">
          <div className="grid grid-cols-3 gap-0.5 sm:gap-1">
            <div className="min-w-0">
              <span className="text-[7px] sm:text-[8px] text-neutral-400 block">ENGINE</span>
              <span className="text-[10px] sm:text-xs font-bold text-[#24363F] whitespace-nowrap">
                <CountUpNumber value={4.0} decimals={1} suffix="L FLAT-6" />
              </span>
            </div>
            <div className="border-l border-neutral-200 min-w-0">
              <span className="text-[7px] sm:text-[8px] text-neutral-400 block">POWER</span>
              <span className="text-[10px] sm:text-xs font-bold whitespace-nowrap transition-colors duration-300" style={{ color: themeAccentText }}>
                <CountUpNumber value={525} suffix=" HP" />
              </span>
            </div>
            <div className="border-l border-neutral-200 min-w-0">
              <span className="text-[7px] sm:text-[8px] text-neutral-400 block">WEIGHT</span>
              <span className="text-[10px] sm:text-xs font-bold text-[#24363F] whitespace-nowrap">
                <CountUpNumber value={pkg.weight} duration={800} suffix=" KG" />
              </span>
            </div>
          </div>
          <div className="border-t border-neutral-200/70 pt-1 grid grid-cols-3 gap-0.5 sm:gap-1">
            <div className="min-w-0">
              <span className="text-[7px] sm:text-[8px] text-neutral-400 block">0-100</span>
              <span className="text-[10px] sm:text-xs font-bold text-[#24363F] whitespace-nowrap">
                <CountUpNumber value={3.2} decimals={1} suffix=" S" />
              </span>
            </div>
            <div className="border-l border-neutral-200 min-w-0">
              <span className="text-[7px] sm:text-[8px] text-neutral-400 block">TOP SPEED</span>
              <span className="text-[10px] sm:text-xs font-bold text-[#24363F] whitespace-nowrap">
                <CountUpNumber value={pkg.topSpeed} duration={850} suffix=" KM/H" />
              </span>
            </div>
            <div className="border-l border-neutral-200 min-w-0">
              <span className="text-[7px] sm:text-[8px] text-neutral-400 block">DOWNFORCE</span>
              <span className="text-[10px] sm:text-xs font-bold whitespace-nowrap transition-colors duration-300" style={{ color: themeAccentText }}>
                <CountUpNumber value={pkg.downforce} duration={850} suffix=" KG" />
              </span>
            </div>
          </div>
        </div>

        {/* Subtle Mobile Aero Pack Note */}
        <div className="lg:hidden text-center -mt-1 mb-1 pointer-events-none">
          <span className="font-mono text-[8px] tracking-wider text-[rgba(36,54,63,0.58)]">
            {pkg.note}
          </span>
        </div>

        {/* Bottom Bar: Nürburgring Record & Scroll CTA (sits cleanly above compact HUD dock) */}
        <div className="flex items-center justify-between gap-2 pt-1 pointer-events-none">
          <div className="flex items-center gap-2 bg-white/80 backdrop-blur-md px-3 sm:px-3.5 py-1.5 rounded-full border border-[rgba(36,54,63,0.14)] shadow-sm pointer-events-auto min-w-0">
            <span className="w-2 h-2 rounded-full transition-colors duration-300 shrink-0" style={{ backgroundColor: themeAccent }} />
            <span className="font-mono text-[9px] sm:text-[11px] text-[#24363F] font-bold uppercase tracking-wider truncate">
              <span className="hidden sm:inline">NÜRBURGRING: </span>
              <span className="sm:hidden">RING: </span>
              <CountUpLapTime
                minutes={pkg.lapMin}
                seconds={pkg.lapSec}
                duration={1000}
                className="transition-colors duration-300"
                style={{ color: themeAccentText }}
              />
            </span>
          </div>

          <a
            href="#intro-section"
            className="flex items-center gap-1.5 sm:gap-2.5 px-3 sm:px-4 py-1.5 bg-white/90 backdrop-blur-md rounded-full border border-[rgba(36,54,63,0.2)] hover:border-[#191919] transition-all shadow-sm group cursor-pointer pointer-events-auto shrink-0"
          >
            <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-[#24363f] font-semibold">
              <span className="hidden sm:inline">Explore Specs</span>
              <span className="sm:hidden">Specs</span>
            </span>
            <div className="size-4 sm:size-5 shrink-0 flex items-center justify-center">
              <canvas ref={canvasRef} width={24} height={24} className="align-top w-full h-full" />
            </div>
            <ArrowDown className="w-3.5 h-3.5 text-[#24363f] group-hover:translate-y-0.5 transition-transform" />
          </a>
        </div>

      </div>
    </section>
  );
}
