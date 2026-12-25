import React, { useState } from 'react';
import { Gauge, ShieldCheck, Navigation, Flame } from 'lucide-react';
import CountUpNumber from './CountUpNumber';
import ScrollReveal from './ScrollReveal';
import TiltCard3D from './TiltCard3D';

export default function SolutionsSection() {
  const [activeTab, setActiveTab] = useState('track');

  const modes = {
    track: {
      title: 'Track Mode',
      downforceNum: 385,
      downforce: '385 kg @ 200 km/h',
      suspension: 'Stiffened PASM Motorsport Dampers',
      wingAngle: 'Performance Stage 4 (Max Aero)',
      desc: 'Optimized for circuits like Nürburgring Nordschleife, Spa-Francorchamps, and Laguna Seca. Maximum downforce setting with active front diffuser angle adjustment.',
      icon: Flame,
    },
    nurburgring: {
      title: 'Nürburgring Spec',
      downforceNum: 320,
      downforce: '320 kg @ 200 km/h',
      suspension: 'Bump & Rebound Tuned for Carousel Compression',
      wingAngle: 'Stage 3 Medium-High Aero',
      desc: 'Calibrated specifically for the 73-corner Nordschleife layout. Absorbs curb strikes while maintaining high-speed aerodynamic stability.',
      icon: Navigation,
    },
    road: {
      title: 'Road Comfort',
      downforceNum: 144,
      downforce: '144 kg @ 200 km/h',
      suspension: 'PASM Comfort Mode (+ Front Axle Lift)',
      wingAngle: 'Stage 1 Low Drag Efficiency',
      desc: 'Softened active damper curves for public roads. Includes 40mm pneumatic front axle lift to easily clear steep driveways and speed bumps.',
      icon: ShieldCheck,
    },
    telemetry: {
      title: 'Telemetry AI',
      downforceNum: 409,
      downforce: 'Dynamic Auto-Vectoring',
      suspension: 'Real-time Cornering Load Adaptation',
      wingAngle: 'GPS Sector-Based Active Aero',
      desc: 'Integrates with Porsche Track Precision App. Live sensor streaming records throttle position, steering angle, lateral Gs, and split sector times.',
      icon: Gauge,
    },
  };

  const activeData = modes[activeTab];
  const IconComponent = activeData.icon;

  return (
    <section id="solutions" className="bg-transparent px-4 md:px-8 dsk:px-12 py-16 sm:py-24 border-t border-[rgba(36,54,63,0.24)] pointer-events-auto">
      <ScrollReveal>
      <div className="bg-white/75 backdrop-blur-md rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-12 border border-[rgba(36,54,63,0.15)] shadow-lg overflow-hidden">
        {/* Header */}
        <div className="flex w-full flex-col items-start gap-4 border-b border-[rgba(36,54,63,0.24)] pb-8 sm:pb-12 dsk:flex-row dsk:items-start dsk:justify-between">
          <div>
            <span className="theme-accent-text font-mono text-xs uppercase tracking-widest block mb-2 font-semibold">
              [ 05 // Setup & Modes ]
            </span>
            <h2 className="font-light text-4xl sm:text-7xl lg:text-[120px] leading-none tracking-tight text-[#24363F]">
              Driving Modes
            </h2>
          </div>
          
          <div className="border border-[rgba(36,54,63,0.24)] flex items-center justify-center px-4 h-9 rounded-full shrink-0 bg-white">
            <span className="text-[rgba(36,54,63,0.64)] text-sm font-mono leading-none">05</span>
          </div>
        </div>

        {/* Tabs Row */}
        <nav className="w-full overflow-x-auto border-b border-[rgba(36,54,63,0.24)] py-6">
          <div className="flex items-center gap-6 md:gap-12 min-w-max">
            {Object.keys(modes).map((key) => {
              const mode = modes[key];
              const isActive = activeTab === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`text-xl md:text-4xl font-light tracking-tight transition-all pb-2 relative font-sans cursor-pointer ${
                    isActive ? 'theme-accent-text font-medium' : 'text-[rgba(36,54,63,0.5)] hover:text-[#24363F]'
                  }`}
                >
                  {mode.title}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-1 theme-accent-bg rounded-full animate-in fade-in duration-200" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Active Tab Spec Content */}
        <div className="grid grid-cols-12 gap-8 pt-12 items-center">
          <div className="col-span-12 lg:col-span-6 space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-[var(--accent-soft)] theme-accent-text rounded-lg">
                <IconComponent className="w-6 h-6" />
              </div>
              <span className="font-mono text-xs text-neutral-500 uppercase tracking-widest font-semibold">
                ACTIVE TELEMETRY PROFILE
              </span>
            </div>

            <h3 className="text-3xl font-light text-[#24363F]">
              {activeData.title}
            </h3>

            <p className="text-lg text-[rgba(36,54,63,0.8)] font-light leading-relaxed">
              {activeData.desc}
            </p>

            <div className="space-y-4 pt-4 font-mono text-sm border-t border-[rgba(36,54,63,0.12)]">
              <div className="flex justify-between py-2 border-b border-[rgba(36,54,63,0.08)]">
                <span className="text-neutral-500 font-semibold">DOWNFORCE LOAD:</span>
                <span className="font-bold text-[#24363F]">
                  <CountUpNumber value={activeData.downforceNum} duration={700} suffix=" kg @ 200 km/h" />
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-[rgba(36,54,63,0.08)]">
                <span className="text-neutral-500 font-semibold">SUSPENSION CURVE:</span>
                <span className="font-bold text-[#24363F]">{activeData.suspension}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-neutral-500 font-semibold">REAR WING ANGLE:</span>
                <span className="font-bold theme-accent-text">{activeData.wingAngle}</span>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-6 space-y-6">
            <TiltCard3D maxTilt={4} className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[rgba(36,54,63,0.2)] shadow-xl group">
              <img
                src={`${import.meta.env.BASE_URL}images/gt3_side.jpg`}
                alt="Porsche 911 GT3 Side Profile Render"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-6 flex flex-col justify-end">
                <span className="font-mono text-xs theme-accent-text uppercase tracking-widest block mb-1 font-bold">
                  [ 3D STUDIO PROFILE ]
                </span>
                <h4 className="text-white font-sans text-lg font-semibold">Porsche 911 GT3 Side Profile Spec</h4>
                <p className="text-white/70 font-mono text-xs mt-1">Guards Red Finish // PCCB Yellow Calipers</p>
              </div>
            </TiltCard3D>

            <div className="p-6 bg-[linear-gradient(135deg,#191919_0%,#0B0D0E_100%)] text-white rounded-xl shadow-md font-mono text-xs flex justify-between items-center">
              <span>CHASSIS WEIGHT BALANCE</span>
              <span className="theme-accent-text font-bold">
                <CountUpNumber value={38} suffix="% FRONT" /> / <CountUpNumber value={62} suffix="% REAR" />
              </span>
            </div>
          </div>
        </div>
      </div>
      </ScrollReveal>
    </section>
  );
}
