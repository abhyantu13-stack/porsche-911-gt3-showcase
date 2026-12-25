import React, { useEffect, useRef } from 'react';
import { Smartphone, BarChart3, LineChart, Download } from 'lucide-react';
import CountUpNumber, { CountUpLapTime } from './CountUpNumber';
import ScrollReveal from './ScrollReveal';

export default function SoftwareSection() {
  const canvasRef = useRef(null);

  // 2D Canvas rendering Nürburgring 3D Lap Track Telemetry & Sector Times
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frameId;
    let progress = 0;

    const render = () => {
      progress += 0.005;
      if (progress > 1) progress = 0;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;

      // Draw Grid Lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Draw Nürburgring Track Blueprint Curve synced to active paint accent
      const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#D5001C';
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(40, h / 2);
      ctx.bezierCurveTo(w * 0.25, 40, w * 0.4, h - 40, w * 0.6, h / 2);
      ctx.bezierCurveTo(w * 0.75, 40, w * 0.85, h - 60, w - 40, h / 2);
      ctx.stroke();

      // Exact cubic Bezier evaluation helper
      const cubic = (p0, p1, p2, p3, u) => {
        const inv = 1 - u;
        return inv * inv * inv * p0 + 3 * inv * inv * u * p1 + 3 * inv * u * u * p2 + u * u * u * p3;
      };

      // Draw Live Telemetry Dot moving strictly along the drawn two-segment Bezier track
      let dotX, dotY;
      if (progress < 0.5) {
        const u = progress * 2;
        dotX = cubic(40, w * 0.25, w * 0.4, w * 0.6, u);
        dotY = cubic(h / 2, 40, h - 40, h / 2, u);
      } else {
        const u = (progress - 0.5) * 2;
        dotX = cubic(w * 0.6, w * 0.75, w * 0.85, w - 40, u);
        dotY = cubic(h / 2, 40, h - 60, h / 2, u);
      }

      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      frameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <section id="software" className="bg-[#0B0D0E]/90 backdrop-blur-sm text-white px-4 md:px-8 dsk:px-12 py-16 sm:py-24 border-t border-white/10 pointer-events-auto overflow-hidden">
      
      {/* Header */}
      <div className="flex w-full flex-col items-start gap-4 border-b border-white/10 pb-8 sm:pb-12 dsk:flex-row dsk:items-start dsk:justify-between">
        <div>
          <span className="theme-accent-text font-mono text-xs uppercase tracking-widest block mb-2">
            [ 07 // Telemetry & Software ]
          </span>
          <h2 className="font-light text-4xl sm:text-7xl lg:text-[140px] leading-none tracking-tight">
            Software
          </h2>
        </div>
        
        <div className="border border-white/20 flex items-center justify-center px-4 h-9 rounded-full shrink-0">
          <span className="text-white/60 text-sm font-mono leading-none">07</span>
        </div>
      </div>

      <ScrollReveal>
      <div className="grid grid-cols-12 gap-6 sm:gap-8 pt-8 sm:pt-12 items-center">
        {/* Left Info */}
        <div className="col-span-12 lg:col-span-5 space-y-5 sm:space-y-6 min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 border border-white/20 rounded-full font-mono text-[10px] sm:text-xs theme-accent-text max-w-full">
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">PORSCHE TRACK PRECISION APP</span>
          </div>

          <h3 className="text-2xl sm:text-3xl font-light leading-tight break-words">
            Integrated Data Logging & Live Lap Analysis
          </h3>

          <p className="text-sm sm:text-base text-white/70 font-light leading-relaxed">
            Our processing pipeline connects directly with your smartphone and car Wi-Fi module. Record exact GPS lap times, sector split comparisons, steering angle telemetry, and video overlay for video analysis.
          </p>

          <div className="space-y-3 sm:space-y-4 font-mono text-[11px] sm:text-xs text-white/80 pt-4 border-t border-white/10">
            <div className="flex items-start gap-3 min-w-0">
              <BarChart3 className="w-4 h-4 theme-accent-text shrink-0 mt-0.5" />
              <span className="min-w-0 break-words">Real-Time Sector Split Delta (±0.01 s)</span>
            </div>
            <div className="flex items-start gap-3 min-w-0">
              <LineChart className="w-4 h-4 theme-accent-text shrink-0 mt-0.5" />
              <span className="min-w-0 break-words">Lateral G-Force Acceleration Mapping</span>
            </div>
            <div className="flex items-start gap-3 min-w-0">
              <Download className="w-4 h-4 theme-accent-text shrink-0 mt-0.5" />
              <span className="min-w-0 break-words">Export CSV & VBO Data to Circuit Analysis Tools</span>
            </div>
          </div>
        </div>

        {/* Right Canvas Telemetry Render */}
        <div className="col-span-12 lg:col-span-7 bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-6 relative overflow-hidden min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] sm:text-xs text-white/50 mb-3 sm:mb-4">
            <span className="truncate">NÜRBURGRING // LAP 3</span>
            <span className="text-emerald-400 shrink-0">
              <CountUpLapTime minutes={6} seconds={55.34} /> MIN
            </span>
          </div>

          {/* 2D Canvas Track Graph */}
          <div className="aspect-video w-full relative rounded-lg overflow-hidden bg-black/40 border border-white/10">
            <canvas ref={canvasRef} width={640} height={360} className="w-full h-full object-cover" />
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-3 sm:mt-4 font-mono text-[10px] sm:text-xs text-center">
            <div className="p-2 sm:p-3 bg-white/5 rounded-lg min-w-0">
              <span className="text-white/50 block text-[8px] sm:text-[10px]">MAX SPEED</span>
              <span className="text-white font-bold text-xs sm:text-base whitespace-nowrap">
                <CountUpNumber value={308} suffix=" KM/H" />
              </span>
            </div>
            <div className="p-2 sm:p-3 bg-white/5 rounded-lg min-w-0">
              <span className="text-white/50 block text-[8px] sm:text-[10px]">BRAKING</span>
              <span className="theme-accent-text font-bold text-xs sm:text-base whitespace-nowrap">
                <CountUpNumber value={-1.68} decimals={2} suffix=" G" />
              </span>
            </div>
            <div className="p-2 sm:p-3 bg-white/5 rounded-lg min-w-0">
              <span className="text-white/50 block text-[8px] sm:text-[10px]">AVG SPEED</span>
              <span className="text-white font-bold text-xs sm:text-base whitespace-nowrap">
                <CountUpNumber value={180} suffix=" KM/H" />
              </span>
            </div>
          </div>
        </div>
      </div>
      </ScrollReveal>
    </section>
  );
}
