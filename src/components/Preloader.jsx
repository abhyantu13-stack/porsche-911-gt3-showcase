import React, { useEffect, useState, useRef } from 'react';

const START_ANGLE = -225;
const SWEEP_ANGLE = 270;
const CX = 160;
const CY = 160;
const R_OUTER = 128;
const R_TRACK = 110;
const R_TICK_MAJOR = 99;
const R_TICK_MINOR = 105;
const R_LABEL = 82;
const ARC_LENGTH = 2 * Math.PI * R_OUTER * (SWEEP_ANGLE / 360);

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx, cy, r, startDeg, endDeg) {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const sweep = endDeg - startDeg;
  const largeArcFlag = Math.abs(sweep) <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

/**
 * Stunning 60/120fps Porsche 911 GT3 RS launch-control tachometer & G-force accelerometer preloader.
 * Drives SVG needle, glowing progress arc, live G-force dot, and progress bar directly via refs
 * inside requestAnimationFrame for silky zero-jank motion on both desktop and mobile.
 */
export default function Preloader({ modelLoaded = false, loadProgress = 0, onRevealStart, onComplete }) {
  const [loaded, setLoaded] = useState(false);
  const [animatingOut, setAnimatingOut] = useState(false);
  const [readout, setReadout] = useState({
    pct: 0,
    rpm: 0,
    speed: 0,
    g: '0.00',
    gear: 'N',
    status: 'IGNITING 4.0L FLAT-SIX',
    isRedline: false,
    isLaunch: false,
  });

  const modelLoadedRef = useRef(modelLoaded);
  const loadProgressRef = useRef(loadProgress);
  const hasFinishedRef = useRef(false);
  const startTimeRef = useRef(Date.now());

  // Direct DOM refs for silky zero-jank 60/120fps animations
  const needleGroupRef = useRef(null);
  const arcPathRef = useRef(null);
  const glowArcPathRef = useRef(null);
  const gDotRef = useRef(null);
  const barFillRef = useRef(null);
  const haloRef = useRef(null);
  const outerRingRef = useRef(null);

  useEffect(() => {
    modelLoadedRef.current = modelLoaded;
  }, [modelLoaded]);

  useEffect(() => {
    loadProgressRef.current = loadProgress;
  }, [loadProgress]);

  useEffect(() => {
    let rafId;
    let outTimer;
    let doneTimer;
    let current = 0;
    let velocity = 0;
    let lastTime = performance.now();
    let lastUiUpdate = 0;

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;
      const elapsed = (Date.now() - startTimeRef.current) / 1000;

      // Sync target with real GLB download progress (8s fallback so user is never trapped)
      const ready = modelLoadedRef.current || elapsed > 8.0;
      const realPct = Math.max(loadProgressRef.current, Math.min(89, elapsed * 54));
      const target = ready ? 100 : Math.min(92, realPct);

      // Critically damped spring gives realistic weighted Porsche GT3 tachometer needle motion
      const stiffness = target >= 100 ? 30 : 18;
      const damping = target >= 100 ? 9.8 : 7.8;
      const accel = (target - current) * stiffness - velocity * damping;
      velocity += accel * dt;
      current = Math.max(0, Math.min(100, current + velocity * dt));

      if (target >= 100 && Math.abs(100 - current) < 0.35 && Math.abs(velocity) < 1.2) {
        current = 100;
      }

      const norm = current / 100;
      const needleAngle = START_ANGLE + norm * SWEEP_ANGLE;
      const dashOffset = ARC_LENGTH * (1 - norm);

      // Direct SVG/CSS transform updates — zero React re-render overhead!
      if (needleGroupRef.current) {
        needleGroupRef.current.setAttribute('transform', `rotate(${needleAngle + 90} ${CX} ${CY})`);
      }
      if (arcPathRef.current) {
        arcPathRef.current.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;
      }
      if (glowArcPathRef.current) {
        glowArcPathRef.current.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;
      }
      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${norm.toFixed(4)})`;
      }
      if (outerRingRef.current) {
        outerRingRef.current.style.transform = `rotate(${(elapsed * 14 + norm * 35).toFixed(2)}deg)`;
      }
      // Live G-force accelerometer dot pulls smoothly downward inside the r=18 target + slight sway
      if (gDotRef.current) {
        const gPullY = Math.sin(norm * Math.PI * 0.5) * 11.5;
        const gSwayX = Math.sin(elapsed * 4.5) * norm * 1.8;
        gDotRef.current.setAttribute(
          'transform',
          `translate(${gSwayX.toFixed(2)} ${gPullY.toFixed(2)})`
        );
      }
      if (haloRef.current) {
        const isHot = current >= 84;
        haloRef.current.style.opacity = `${(0.45 + norm * 0.55).toFixed(3)}`;
        haloRef.current.style.background = isHot
          ? 'rgba(213, 0, 28, 0.18)'
          : 'var(--page-glow, rgba(112,184,45,0.14))';
        haloRef.current.style.transform = `scale(${(0.95 + norm * 0.18).toFixed(3)})`;
      }

      // Throttle digital number text updates cleanly (~24fps)
      if (now - lastUiUpdate > 42 || current >= 100) {
        lastUiUpdate = now;
        const rpm = Math.round(norm * 9000);
        const speed = Math.round(norm * 318);
        const g = (Math.sin(norm * Math.PI * 0.5) * 1.42).toFixed(2);
        const gear =
          current < 12 ? 'N' : current < 26 ? '1' : current < 42 ? '2' : current < 58 ? '3' : current < 74 ? '4' : current < 88 ? '5' : '6';
        const status =
          current < 28
            ? 'IGNITING 4.0L FLAT-SIX'
            : current < 60
              ? 'ASSEMBLING 3D CHASSIS'
              : current < 92
                ? 'CALIBRATING ACTIVE AERO'
                : 'LAUNCH CONTROL READY';
        setReadout({
          pct: Math.round(current),
          rpm,
          speed,
          g,
          gear,
          status,
          isRedline: rpm >= 7600,
          isLaunch: current >= 96,
        });
      }

      if (current >= 100 && !hasFinishedRef.current) {
        hasFinishedRef.current = true;
        outTimer = setTimeout(() => {
          setAnimatingOut(true);
          if (onRevealStart) onRevealStart();
          doneTimer = setTimeout(() => {
            setLoaded(true);
            if (onComplete) onComplete();
          }, 860);
        }, 320);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(outTimer);
      clearTimeout(doneTimer);
    };
  }, [onRevealStart, onComplete]);

  if (loaded) return null;

  const redlineStart = START_ANGLE + (7.6 / 9) * SWEEP_ANGLE;
  const redlineEnd = START_ANGLE + SWEEP_ANGLE;

  // Inner Porsche tachometer tick marks (major 0-9 + crisp minor subdivisions)
  const ticks = [];
  for (let i = 0; i <= 45; i++) {
    const isMajor = i % 5 === 0;
    const majorVal = i / 5;
    const a = START_ANGLE + (i / 45) * SWEEP_ANGLE;
    const isRed = majorVal >= 7.6;
    const p1 = polarToCartesian(CX, CY, isMajor ? R_TICK_MAJOR - 3 : R_TICK_MINOR, a);
    const p2 = polarToCartesian(CX, CY, R_TRACK + 5, a);
    ticks.push(
      <line
        key={`t-${i}`}
        x1={p1.x}
        y1={p1.y}
        x2={p2.x}
        y2={p2.y}
        stroke={isRed ? '#D5001C' : isMajor ? '#182026' : 'rgba(36,54,63,0.24)'}
        strokeWidth={isMajor ? 2.6 : 1.15}
        strokeLinecap="round"
      />
    );
    if (isMajor) {
      const lp = polarToCartesian(CX, CY, R_LABEL, a);
      ticks.push(
        <text
          key={`l-${majorVal}`}
          x={lp.x}
          y={lp.y + 4.5}
          textAnchor="middle"
          fill={isRed ? '#D5001C' : '#1E2933'}
          fontSize="12.5"
          fontWeight={isRed ? '800' : '700'}
          fontFamily="'JetBrains Mono', monospace"
        >
          {majorVal}
        </text>
      );
    }
  }

  // Subtle CNC micro-knurling ticks around the machined aluminum bezel perimeter
  const bezelTicks = [];
  for (let i = 0; i < 60; i++) {
    const a = i * 6;
    const isCard = i % 15 === 0;
    const p1 = polarToCartesian(CX, CY, isCard ? 140 : 143, a);
    const p2 = polarToCartesian(CX, CY, 148, a);
    bezelTicks.push(
      <line
        key={`bz-${i}`}
        x1={p1.x}
        y1={p1.y}
        x2={p2.x}
        y2={p2.y}
        stroke={isCard ? 'rgba(25,35,45,0.45)' : 'rgba(36,54,63,0.14)'}
        strokeWidth={isCard ? 1.8 : 0.9}
      />
    );
  }

  return (
    <>
      {/* Stunning Porsche 911 GT3 RS Porcelain + Brushed Aluminum Instrument Cluster Preloader */}
      <div
        className={`fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          animatingOut ? 'opacity-0 scale-[1.06] blur-sm pointer-events-none' : 'opacity-100 scale-100'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 46%, #FFFFFF 0%, var(--page-bg, #F6F8FA) 54%, #E6ECF1 100%)',
        }}
      >
        {/* Subtle Architectural Blueprint Grid matching the Hero Studio Floor */}
        <div
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(36,54,63,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(36,54,63,0.06) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage: 'radial-gradient(circle at 50% 48%, rgba(0,0,0,0.85) 12%, rgba(0,0,0,0) 74%)',
            WebkitMaskImage: 'radial-gradient(circle at 50% 48%, rgba(0,0,0,0.85) 12%, rgba(0,0,0,0) 74%)',
          }}
        />

        {/* Monumental Watermark Typography */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
          <span className="font-extrabold text-[20vw] leading-none text-[#191919]/[0.032] tracking-tighter uppercase font-sans -rotate-6">
            GT3 RS
          </span>
        </div>

        {/* Precision Corner Telemetry Reticles (clean desktop cockpit feel!) */}
        <div className="hidden sm:flex fixed top-7 left-9 items-center gap-3 font-mono text-[10px] tracking-[0.22em] text-[#24363F]/60 uppercase pointer-events-none">
          <span className="w-4 h-px bg-[#24363F]/30" />
          <span>OIL <strong className="text-[#191919]">92°C</strong></span>
          <span className="text-[#24363F]/25">•</span>
          <span>COOLANT <strong className="text-[#191919]">88°C</strong></span>
        </div>
        <div className="hidden sm:flex fixed top-7 right-9 items-center gap-3 font-mono text-[10px] tracking-[0.22em] text-[#24363F]/60 uppercase pointer-events-none">
          <span>PDK <strong className="text-[#191919]">7-SPD</strong></span>
          <span className="text-[#24363F]/25">•</span>
          <span style={{ color: 'var(--accent-text, #589620)' }} className="font-bold">TRACK MODE</span>
          <span className="w-4 h-px bg-[#24363F]/30" />
        </div>
        <div className="hidden sm:flex fixed bottom-7 left-9 items-center gap-3 font-mono text-[10px] tracking-[0.22em] text-[#24363F]/60 uppercase pointer-events-none">
          <span className="w-4 h-px bg-[#24363F]/30" />
          <span>TYRE <strong className="text-[#191919]">2.0 / 2.2 BAR</strong></span>
        </div>
        <div className="hidden sm:flex fixed bottom-7 right-9 items-center gap-3 font-mono text-[10px] tracking-[0.22em] text-[#24363F]/60 uppercase pointer-events-none">
          <span>WEISSACH <strong className="text-[#191919]">4.0L NA</strong></span>
          <span className="w-4 h-px bg-[#24363F]/30" />
        </div>

        {/* Outer Rotating CAD Calibration Ring */}
        <div
          ref={outerRingRef}
          className="absolute w-[316px] h-[316px] sm:w-[454px] sm:h-[454px] rounded-full border border-dashed border-[#24363F]/20 pointer-events-none"
        >
          <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#D5001C]/70" />
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--accent, #70B82D)' }} />
          <span className="absolute top-1/2 -left-1 -translate-y-1/2 w-1 h-1 rounded-full bg-[#24363F]/40" />
          <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-1 h-1 rounded-full bg-[#24363F]/40" />
        </div>

        {/* Subtle Inner Counter-Ring */}
        <div className="absolute w-[290px] h-[290px] sm:w-[412px] sm:h-[412px] rounded-full border border-[#24363F]/[0.07] pointer-events-none" />

        {/* Dynamic Reactive Glow Halo */}
        <div
          ref={haloRef}
          className="absolute w-[240px] h-[240px] sm:w-[360px] sm:h-[360px] rounded-full blur-3xl pointer-events-none transition-colors duration-300"
          style={{
            background: 'var(--page-glow, rgba(112,184,45,0.14))',
            opacity: 0.55,
          }}
        />

        {/* Top Emblem Header */}
        <div className="relative z-10 flex items-center gap-2 sm:gap-2.5 mb-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] sm:tracking-[0.26em] text-[#24363F]/70 px-4">
          <span
            className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold text-white shadow-sm transition-colors duration-200 ${
              readout.isLaunch ? 'animate-pulse' : ''
            }`}
            style={{ backgroundColor: readout.isRedline ? '#D5001C' : 'var(--accent, #70B82D)' }}
          >
            GT3
          </span>
          <span className="font-bold text-[#191919]">911 GT3 RS</span>
          <span className="text-[#24363F]/30">//</span>
          <span>Launch Check</span>
        </div>

        {/* Recessed 10-LED Motorsport Shift Light Bar */}
        <div className="relative z-10 flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#24363F]/15 shadow-sm mb-3 sm:mb-4">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((idx) => {
            const threshold = (idx + 1) * 9.5;
            const lit = readout.pct >= threshold || readout.isLaunch;
            const color = readout.isLaunch
              ? '#D5001C'
              : idx < 4
                ? '#70B82D'
                : idx < 7
                  ? '#F59E0B'
                  : '#D5001C';
            return (
              <span
                key={idx}
                className="w-2.5 sm:w-3 h-1.5 rounded-full transition-all duration-150"
                style={{
                  backgroundColor: lit ? color : 'rgba(36,54,63,0.12)',
                  boxShadow: lit ? `0 0 ${readout.isLaunch ? '12px' : '8px'} ${color}` : 'none',
                  opacity: lit ? 1 : 0.75,
                }}
              />
            );
          })}
        </div>

        {/* Central CNC Machined-Silver & Porcelain Analog Tachometer + Live G-Force Accelerometer */}
        <div className="relative z-10 w-[262px] h-[262px] sm:w-[366px] sm:h-[366px] flex items-center justify-center">
          <svg viewBox="0 0 320 320" className="w-full h-full drop-shadow-[0_24px_48px_rgba(18,28,38,0.16)]">
            <defs>
              <linearGradient id="gt3-light-grad" x1="0%" y1="70%" x2="100%" y2="30%">
                <stop offset="0%" stopColor="var(--accent, #70B82D)" />
                <stop offset="45%" stopColor="#1E2933" />
                <stop offset="76%" stopColor="#E67E22" />
                <stop offset="100%" stopColor="#D5001C" />
              </linearGradient>
              <linearGradient id="gt3-bezel-outer" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="35%" stopColor="#E8ECF0" />
                <stop offset="68%" stopColor="#C8D0D8" />
                <stop offset="100%" stopColor="#EFF3F7" />
              </linearGradient>
              <radialGradient id="gt3-dial-face" cx="50%" cy="44%" r="58%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="78%" stopColor="#F5F7FA" />
                <stop offset="100%" stopColor="#E8EDF2" />
              </radialGradient>
              <linearGradient id="gt3-glass-sheen" x1="15%" y1="0%" x2="80%" y2="85%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.58)" />
                <stop offset="38%" stopColor="rgba(255,255,255,0.10)" />
                <stop offset="48%" stopColor="rgba(255,255,255,0.0)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.14)" />
              </linearGradient>
              <filter id="gt3-needle-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="gt3-arc-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4.0" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                </feMerge>
              </filter>
            </defs>

            {/* Outer Machined Aluminum Bezel */}
            <circle cx={CX} cy={CY} r={153} fill="url(#gt3-bezel-outer)" stroke="rgba(25,35,45,0.20)" strokeWidth="1.4" />
            {bezelTicks}

            {/* Deep Inner Shadow Ring & Porcelain Dial Face */}
            <circle cx={CX} cy={CY} r={139} fill="url(#gt3-dial-face)" stroke="rgba(36,54,63,0.16)" strokeWidth="1.5" />
            <circle cx={CX} cy={CY} r={134} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1" />

            {/* Subtle Crosshair Lines inside Dial */}
            <line x1={CX} y1={42} x2={CX} y2={62} stroke="rgba(36,54,63,0.12)" strokeWidth="1" />
            <line x1={42} y1={CY} x2={62} y2={CY} stroke="rgba(36,54,63,0.12)" strokeWidth="1" />
            <line x1={258} y1={CY} x2={278} y2={CY} stroke="rgba(36,54,63,0.12)" strokeWidth="1" />

            {/* Mini Live G-Force Accelerometer Target (centered with clean spacing below 4 & 5!) */}
            <g transform={`translate(${CX} 118)`}>
              <circle cx="0" cy="0" r="18" fill="rgba(36,54,63,0.035)" stroke="rgba(36,54,63,0.16)" strokeWidth="1" />
              <circle cx="0" cy="0" r="9" fill="none" stroke="rgba(36,54,63,0.12)" strokeWidth="0.9" strokeDasharray="2 2" />
              <line x1="-18" y1="0" x2="18" y2="0" stroke="rgba(36,54,63,0.12)" strokeWidth="0.8" />
              <line x1="0" y1="-18" x2="0" y2="18" stroke="rgba(36,54,63,0.12)" strokeWidth="0.8" />
              <text x="0" y="-22" textAnchor="middle" fill="rgba(36,54,63,0.48)" fontSize="5.4" fontWeight="700" fontFamily="'JetBrains Mono', monospace" letterSpacing="0.9">
                G-FORCE
              </text>
              <g ref={gDotRef}>
                <circle cx="0" cy="0" r="4.6" fill="#D5001C" opacity="0.22" />
                <circle cx="0" cy="0" r="2.6" fill="#D5001C" stroke="#FFFFFF" strokeWidth="1" />
              </g>
            </g>

            {/* Background Track Arc */}
            <path
              d={describeArc(CX, CY, R_OUTER, START_ANGLE, redlineEnd)}
              fill="none"
              stroke="rgba(36,54,63,0.10)"
              strokeWidth="8"
              strokeLinecap="round"
            />

            {/* Redline Zone Arc */}
            <path
              d={describeArc(CX, CY, R_TRACK + 1, redlineStart, redlineEnd)}
              fill="none"
              stroke="rgba(213,0,28,0.85)"
              strokeWidth="5.5"
              strokeLinecap="round"
            />

            {/* Soft Halo Glow Behind Progress Arc */}
            <path
              ref={glowArcPathRef}
              d={describeArc(CX, CY, R_OUTER, START_ANGLE, redlineEnd)}
              fill="none"
              stroke="url(#gt3-light-grad)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={ARC_LENGTH}
              strokeDashoffset={ARC_LENGTH}
              opacity="0.45"
              filter="url(#gt3-arc-glow)"
            />

            {/* Crisp GPU-Friendly strokeDashoffset Progress Arc */}
            <path
              ref={arcPathRef}
              d={describeArc(CX, CY, R_OUTER, START_ANGLE, redlineEnd)}
              fill="none"
              stroke="url(#gt3-light-grad)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={ARC_LENGTH}
              strokeDashoffset={ARC_LENGTH}
            />

            {ticks}

            {/* Critically Damped 60/120fps Weighted GT3 Needle */}
            <g ref={needleGroupRef} transform={`rotate(${START_ANGLE + 90} ${CX} ${CY})`}>
              {/* Soft shadow behind needle */}
              <polygon
                points={`${CX - 2.6},${CY + 20} ${CX + 2.6},${CY + 20} ${CX + 1.0},${CY - 102} ${CX - 1.0},${CY - 102}`}
                fill="rgba(0,0,0,0.16)"
                transform="translate(2, 3)"
              />
              <polygon
                points={`${CX - 3.0},${CY + 18} ${CX + 3.0},${CY + 18} ${CX + 1.05},${CY - 104} ${CX - 1.05},${CY - 104}`}
                fill="#D5001C"
                filter="url(#gt3-needle-glow)"
              />
              <rect x={CX - 0.5} y={CY - 96} width="1" height="84" fill="rgba(255,255,255,0.65)" />
            </g>

            {/* Machined Center Hub Cap */}
            <circle cx={CX} cy={CY} r={16} fill="#161D24" stroke="#DCE3EA" strokeWidth="2.2" />
            <circle cx={CX} cy={CY} r={10} fill="#24303C" stroke="rgba(255,255,255,0.18)" strokeWidth="0.9" />
            <circle cx={CX} cy={CY} r={4.2} fill="#D5001C" />

            {/* Subtle Sapphire Crystal Glass Glare Overlay */}
            <circle cx={CX} cy={CY} r={138} fill="url(#gt3-glass-sheen)" pointerEvents="none" />
          </svg>

          {/* Clean Light-Theme Digital Telemetry Cluster Inside Lower Half of Dial */}
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-[30px] sm:pb-[46px] pointer-events-none font-mono">
            <div
              className="px-2 sm:px-2.5 py-0.5 mb-1 sm:mb-1.5 rounded-full border text-[9px] sm:text-[10px] font-bold tracking-widest transition-colors duration-200 shadow-sm"
              style={{
                borderColor: readout.isRedline ? '#D5001C' : 'rgba(36,54,63,0.18)',
                backgroundColor: readout.isRedline ? 'rgba(213,0,28,0.10)' : 'rgba(255,255,255,0.85)',
                color: readout.isRedline ? '#D5001C' : '#1E2933',
              }}
            >
              GEAR {readout.gear}
            </div>

            <div className="flex items-baseline gap-1 leading-none">
              <span className="text-2xl sm:text-4xl font-extrabold tabular-nums text-[#141A20] tracking-tight">
                {readout.speed}
              </span>
              <span className="text-[9px] sm:text-[10px] text-[#24363F]/55 uppercase font-semibold">km/h</span>
            </div>

            <div className="flex items-center gap-2 mt-1 sm:mt-1.5 text-[9px] sm:text-[10px] tabular-nums tracking-wider">
              <span className={readout.isRedline ? 'text-[#D5001C] font-bold' : 'text-[#24363F]/75 font-semibold'}>
                {readout.rpm.toLocaleString()} RPM
              </span>
              <span className="text-[#24363F]/25">|</span>
              <span className="font-bold" style={{ color: 'var(--accent-text, #589620)' }}>
                {readout.g} G
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Progress Strip & Launch Status */}
        <div className="relative z-10 w-[262px] sm:w-[320px] mt-4 sm:mt-5 space-y-2 font-mono">
          <div className="flex items-center justify-between text-[9px] sm:text-[10px] uppercase tracking-widest">
            <span className={readout.isRedline ? 'text-[#D5001C] font-bold' : 'text-[#24363F]/75 font-semibold'}>
              {readout.status}
            </span>
            <span className="text-[#141A20] font-extrabold tabular-nums">{readout.pct}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#24363F]/10 overflow-hidden shadow-inner">
            <div
              ref={barFillRef}
              className="h-full w-full rounded-full origin-left"
              style={{
                transform: 'scaleX(0)',
                background: 'linear-gradient(90deg, var(--accent, #70B82D) 0%, #1E2933 52%, #D5001C 100%)',
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[8px] sm:text-[9px] uppercase tracking-[0.2em] text-[#24363F]/45 pt-0.5">
            <span>×1000 r/min</span>
            <span className="text-[#D5001C]/75 font-semibold">9,000 Redline</span>
          </div>
        </div>
      </div>

      {/* Light Architectural 6-Column Curtain Reveal */}
      <div className="fixed inset-0 z-[115] flex pointer-events-none">
        {[0, 1, 2, 3, 4, 5].map((col) => (
          <div
            key={col}
            className="h-full flex-1 bg-[#E9EEF3] border-r border-black/[0.03] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)]"
            style={{
              transformOrigin: 'bottom',
              transform: animatingOut ? 'scaleY(0)' : 'scaleY(1)',
              transitionDelay: `${col * 55}ms`,
            }}
          />
        ))}
      </div>
    </>
  );
}
