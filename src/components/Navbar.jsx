import React, { useState, useEffect } from 'react';
import { Menu, X, Activity, Palette } from 'lucide-react';

export default function Navbar({
  activeColor,
  setActiveColor,
  scanMode,
  setScanMode,
  resolvedTheme,
  scrollProgress = 0,
}) {
  const [time, setTime] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const accentHex = resolvedTheme?.accent || '#70B82D';
  const accentFg = resolvedTheme?.accentFg || '#FFFFFF';

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getUTCHours()).padStart(2, '0');
      const mins = String(now.getUTCMinutes()).padStart(2, '0');
      setTime(`UTC ${hours}:${mins}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Close menu with Escape key and lock background scrolling while menu is open
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const colorOptions = [
    { name: 'Carrera White', hex: '#F2F4F5' },
    { name: 'Guards Red', hex: '#D5001C' },
    { name: 'Shark Blue', hex: '#0055A5' },
    { name: 'Racing Yellow', hex: '#FFCC00' },
    { name: 'GT Silver', hex: '#B2B7BB' },
    { name: 'Python Green', hex: '#00853D' },
    { name: 'Satin Black', hex: '#1C1E20' },
  ];

  return (
    <>
      <header
        id="site-nav"
        className="fixed top-0 left-0 right-0 z-[70] backdrop-blur-md flex items-center justify-between px-4 sm:px-6 md:px-10 border-b border-[rgba(36,54,63,0.15)] h-14 sm:h-16 transition-colors duration-500 pointer-events-auto"
        style={{ backgroundColor: 'color-mix(in srgb, var(--page-bg) 90%, transparent)' }}
      >
        {/* Left: Crest Logo & Title */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <a href="#hero" className="flex items-center gap-2 sm:gap-2.5 cursor-pointer group shrink-0">
            <div
              className="w-7 h-7 rounded-sm flex items-center justify-center font-mono font-bold text-xs shadow-sm group-hover:scale-105 transition-all duration-300"
              style={{ backgroundColor: accentHex, color: accentFg }}
            >
              GT3
            </div>
            <span className="text-[#24363F] text-sm sm:text-base font-semibold leading-6 tracking-tight lowercase whitespace-nowrap">
              porsche gt3
            </span>
          </a>

          <div className="hidden lg:block w-1 h-1 bg-[rgba(36,54,63,0.48)] rounded-full"></div>

          <span className="hidden lg:block text-[rgba(36,54,63,0.64)] text-sm font-normal">
            Motorsport GT3 Engineering
          </span>
        </div>

        {/* Center: Clean Edition Label */}
        <div className="hidden xl:flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[rgba(36,54,63,0.64)]">
          <span>911 GT3 RS</span>
          <span className="text-[rgba(36,54,63,0.3)]">//</span>
          <span className="text-[#24363F] font-semibold">Interactive 3D Showcase</span>
        </div>

        {/* Right: Clean Action Cluster (Time, Scan, Color, Menu) */}
        <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 font-mono text-xs shrink-0">
          {/* UTC Clock */}
          <span className="hidden sm:inline-block text-[rgba(36,54,63,0.6)] font-medium">
            {time}
          </span>

          {/* Laser Scan Sweep Button */}
          <button
            type="button"
            onClick={() => setScanMode(!scanMode)}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-mono uppercase transition-all rounded-md font-semibold cursor-pointer bg-[rgba(36,54,63,0.08)] text-[#24363F] hover:bg-[rgba(36,54,63,0.15)]"
            style={scanMode ? { backgroundColor: accentHex, color: accentFg } : undefined}
          >
            <Activity className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{scanMode ? 'Scan Active' : 'Scan'}</span>
            <span className="sm:hidden">{scanMode ? 'On' : 'Scan'}</span>
          </button>

          {/* Color Switcher (all official finishes including Satin Black) */}
          <div className="hidden lg:flex items-center gap-1.5 bg-[rgba(36,54,63,0.08)] px-2.5 py-1.5 rounded-full">
            <Palette className="w-3.5 h-3.5 text-[#24363F]" />
            {colorOptions.map((c) => (
              <button
                key={c.hex}
                onClick={() => setActiveColor(c.hex)}
                className={`w-3.5 h-3.5 rounded-full border border-black/20 transition-transform cursor-pointer ${
                  activeColor === c.hex ? 'scale-125 ring-2 ring-[#191919]' : 'hover:scale-110'
                }`}
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
          </div>

          {/* Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center justify-center px-2.5 sm:px-4 py-1.5 bg-[rgba(36,54,63,0.08)] hover:bg-[rgba(36,54,63,0.16)] text-[#24363F] text-[11px] sm:text-xs font-mono uppercase tracking-wider rounded-md transition-colors cursor-pointer font-semibold"
          >
            {menuOpen ? <X className="w-4 h-4 sm:mr-1" /> : <Menu className="w-4 h-4 sm:mr-1" />}
            <span className="hidden sm:inline">{menuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>

        {/* Live 2px scroll progress indicator synced to active theme color */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] origin-left transition-colors duration-300 pointer-events-none"
          style={{
            backgroundColor: accentHex,
            transform: `scaleX(${Math.max(0, Math.min(1, scrollProgress))})`,
          }}
        />
      </header>

      {/* Fullscreen Expandable Menu (covers bottom floating dock cleanly on mobile!) */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[60] pt-20 sm:pt-28 px-4 sm:px-6 md:px-16 pb-12 flex flex-col justify-between overflow-y-auto animate-in fade-in duration-300 transition-colors duration-500"
          style={{ backgroundColor: 'var(--page-bg)' }}
        >
          <div className="grid grid-cols-12 gap-6 sm:gap-8 max-w-7xl mx-auto w-full">
            <div className="col-span-12 lg:col-span-6 space-y-4 sm:space-y-6 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="theme-accent-text text-xs font-mono uppercase tracking-widest block font-semibold">
                  [ 911 GT3 INDEX ]
                </span>
                <span className="sm:hidden text-[11px] font-mono text-[rgba(36,54,63,0.6)]">
                  {time}
                </span>
              </div>
              <nav className="flex flex-col gap-3 sm:gap-4 text-xl sm:text-3xl md:text-4xl font-light tracking-tight text-[#24363F]">
                {[
                  { href: '#hero', title: '01 // Overview', tag: '911 GT3 RS' },
                  { href: '#intro-section', title: '02 // Aerodynamics', tag: 'Swan Wing' },
                  { href: '#gear', title: '03 // Boxer Engine', tag: '9,000 RPM' },
                  { href: '#car-lock', title: '04 // Telemetry HUD', tag: '525 HP' },
                  { href: '#solutions', title: '05 // Driving Modes', tag: 'Track / Road' },
                  { href: '#capabilities', title: '06 // Capabilities', tag: 'Chassis' },
                  { href: '#software', title: '07 // Track Software', tag: 'Lap Data' },
                ].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="hover:opacity-80 transition-colors flex items-center justify-between gap-3 border-b border-[rgba(36,54,63,0.12)] pb-3 sm:pb-4 min-w-0"
                  >
                    <span className="truncate">{link.title}</span>
                    <span className="text-[11px] sm:text-sm font-mono text-neutral-400 whitespace-nowrap shrink-0">
                      {link.tag}
                    </span>
                  </a>
                ))}
              </nav>
            </div>

            {/* Custom Color Selector & Specs */}
            <div className="col-span-12 lg:col-span-6 flex flex-col justify-between gap-6 sm:gap-8 bg-[rgba(36,54,63,0.03)] p-5 sm:p-8 rounded-xl border border-[rgba(36,54,63,0.12)] min-w-0">
              <div>
                <span className="text-[#24363F] text-xs font-mono uppercase tracking-widest block mb-4 font-semibold">
                  [ Select Finish ]
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                  {colorOptions.map((color) => (
                    <button
                      key={color.hex}
                      onClick={() => setActiveColor(color.hex)}
                      className={`flex items-center gap-2.5 p-2.5 sm:p-3 rounded-lg border text-left text-[11px] sm:text-xs font-mono transition-all cursor-pointer min-w-0 ${
                        activeColor === color.hex
                          ? 'bg-white shadow-md font-semibold theme-accent-border'
                          : 'border-transparent bg-white/60 hover:bg-white'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="truncate">{color.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-[rgba(36,54,63,0.12)] pt-5 sm:pt-6 space-y-2.5 sm:space-y-3 font-mono text-[11px] sm:text-xs text-[rgba(36,54,63,0.8)]">
                <div className="flex justify-between gap-2">
                  <span>ENGINE:</span>
                  <span className="font-bold text-right">4.0L Atmospheric Flat-6</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>MAX POWER:</span>
                  <span className="font-bold text-right">525 HP @ 8,500 RPM</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>MAX TORQUE:</span>
                  <span className="font-bold text-right">465 Nm @ 6,250 RPM</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>NÜRBURGRING LAP:</span>
                  <span className="font-bold theme-accent-text text-right">6:44.848 MIN</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
