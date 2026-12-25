import React, { useState } from 'react';
import { Wind, Gauge, Cpu, CheckCircle } from 'lucide-react';
import CountUpNumber from './CountUpNumber';
import ScrollReveal from './ScrollReveal';
import TiltCard3D from './TiltCard3D';

export default function CapabilitiesSection() {
  const [selectedCap, setSelectedCap] = useState('aero');

  const capabilities = {
    aero: {
      title: 'Swan-Neck Aerodynamics',
      subtitle: 'Derived directly from the Porsche 911 RSR GT race car',
      points: [
        'Top-mounted wing supports leave the underwing airflow undisturbed',
        'Generates up to 160% more downforce than previous 911 GT3 (Generation 991.2)',
        'Four-stage adjustable rear wing and active front diffuser blades',
        'Functional hood air outlets channel radiator exhaust air over the roof',
      ],
      tag: 'AERODYNAMIC VECTORING',
    },
    powertrain: {
      title: '4.0L High-RPM Boxer',
      subtitle: 'Naturally aspirated motorsport engine with 9,000 RPM redline',
      points: [
        'Six individual butterfly throttle valves for immediate response',
        'Plasma-coated cylinder liners to withstand extreme piston speeds',
        'Rigid valve train with DLC-coated rocker arms (no hydraulic adjusters)',
        'Central twin stainless steel exhaust pipes with variable acoustic valves',
      ],
      tag: 'MOTORSPORT ENGINE',
    },
    chassis: {
      title: 'Double-Wishbone Front Axle',
      subtitle: 'First time on a serial 911 road car',
      points: [
        'Derived from the Le Mans-winning 911 RSR for high camber stability',
        'Active rear-axle steering turns rear wheels up to 2.0° dynamically',
        'Ball-jointed suspension joints replace rubber bushings for crisp feedback',
        'PASM variable damper system continuously adjusts damping force',
      ],
      tag: 'CHASSIS DYNAMICS',
    },
  };

  const cap = capabilities[selectedCap];

  return (
    <section id="capabilities" className="bg-transparent px-4 md:px-8 dsk:px-12 py-16 sm:py-24 border-t border-[rgba(36,54,63,0.24)] pointer-events-auto">
      <ScrollReveal>
      <div className="bg-white/75 backdrop-blur-md rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-12 border border-[rgba(36,54,63,0.15)] shadow-lg overflow-hidden">
      
      {/* Header Bar */}
      <div className="flex items-start justify-between pb-8 sm:pb-12 w-full max-lg:flex-col max-lg:gap-4">
        <div>
          <span className="theme-accent-text font-mono text-xs uppercase tracking-widest block mb-2">
            [ 06 // Core Capabilities ]
          </span>
          <h2 className="font-light text-4xl sm:text-7xl lg:text-[140px] leading-none tracking-tight text-[#24363F]">
            Capabilities
          </h2>
        </div>
        
        <div className="border border-[rgba(36,54,63,0.24)] flex items-center justify-center px-4 h-9 rounded-full shrink-0">
          <span className="text-[rgba(36,54,63,0.64)] text-sm font-mono leading-none">06</span>
        </div>
      </div>

      {/* Selector Buttons */}
      <div className="flex flex-wrap items-center gap-4 pb-12 border-b border-[rgba(36,54,63,0.15)]">
        <button
          onClick={() => setSelectedCap('aero')}
          className={`flex items-center gap-2 px-6 py-3 rounded-full font-mono text-xs uppercase tracking-wider transition-all cursor-pointer ${
            selectedCap === 'aero'
              ? 'theme-accent-bg shadow-md'
              : 'bg-white border border-[rgba(36,54,63,0.2)] text-[#24363F] hover:border-[var(--accent)]'
          }`}
        >
          <Wind className="w-4 h-4" />
          Aerodynamics
        </button>

        <button
          onClick={() => setSelectedCap('powertrain')}
          className={`flex items-center gap-2 px-6 py-3 rounded-full font-mono text-xs uppercase tracking-wider transition-all cursor-pointer ${
            selectedCap === 'powertrain'
              ? 'theme-accent-bg shadow-md'
              : 'bg-white border border-[rgba(36,54,63,0.2)] text-[#24363F] hover:border-[var(--accent)]'
          }`}
        >
          <Gauge className="w-4 h-4" />
          Powertrain
        </button>

        <button
          onClick={() => setSelectedCap('chassis')}
          className={`flex items-center gap-2 px-6 py-3 rounded-full font-mono text-xs uppercase tracking-wider transition-all cursor-pointer ${
            selectedCap === 'chassis'
              ? 'theme-accent-bg shadow-md'
              : 'bg-white border border-[rgba(36,54,63,0.2)] text-[#24363F] hover:border-[var(--accent)]'
          }`}
        >
          <Cpu className="w-4 h-4" />
          Chassis
        </button>
      </div>

      {/* Capability Details View */}
      <div className="grid grid-cols-12 gap-8 pt-12">
        <div className="col-span-12 lg:col-span-6 space-y-6">
          <span className="font-mono text-xs theme-accent-text uppercase tracking-widest block">
            [ {cap.tag} ]
          </span>

          <h3 className="text-4xl font-light text-[#24363F]">
            {cap.title}
          </h3>

          <p className="text-lg text-[rgba(36,54,63,0.7)] font-light leading-relaxed">
            {cap.subtitle}
          </p>

          <div className="space-y-4 pt-4">
            {cap.points.map((pt, idx) => (
              <div key={idx} className="flex items-start gap-3 p-4 bg-white border border-[rgba(36,54,63,0.12)] rounded-lg">
                <CheckCircle className="w-5 h-5 theme-accent-text shrink-0 mt-0.5" />
                <span className="font-sans text-sm text-[#24363F] font-medium leading-relaxed">{pt}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Feature Visual Grid Box */}
        <TiltCard3D maxTilt={4} className="col-span-12 lg:col-span-6 bg-white border border-[rgba(36,54,63,0.15)] rounded-2xl p-8 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between border-b border-[rgba(36,54,63,0.12)] pb-4 mb-6 font-mono text-xs text-neutral-400">
              <span>SYSTEM ARCHITECTURE DIAGRAM</span>
              <span className="theme-accent-text">PASM <CountUpNumber value={3.0} decimals={1} /></span>
            </div>

            <div className="grid grid-cols-2 gap-4 font-mono text-xs">
              <div className="p-4 bg-[rgba(36,54,63,0.03)] rounded-lg">
                <span className="text-neutral-400 block mb-1">FRONT SUSPENSION</span>
                <span className="font-bold text-[#24363F]">Double Wishbone</span>
              </div>
              <div className="p-4 bg-[rgba(36,54,63,0.03)] rounded-lg">
                <span className="text-neutral-400 block mb-1">REAR AXLE STEER</span>
                <span className="font-bold text-[#24363F]">Active <CountUpNumber value={2.0} decimals={1} suffix="°" /> Angle</span>
              </div>
              <div className="p-4 bg-[rgba(36,54,63,0.03)] rounded-lg">
                <span className="text-neutral-400 block mb-1">DOWNFORCE GAIN</span>
                <span className="font-bold theme-accent-text">+<CountUpNumber value={160} suffix="%" /> vs 991.2</span>
              </div>
              <div className="p-4 bg-[rgba(36,54,63,0.03)] rounded-lg">
                <span className="text-neutral-400 block mb-1">REAR WING</span>
                <span className="font-bold theme-accent-text">Carbon Swan-Neck</span>
              </div>
            </div>
          </div>

          <div className="mt-8 p-4 bg-[#191919] text-white rounded-xl font-mono text-xs flex items-center justify-between">
            <span>MOTORSPORT COMPLIANCE</span>
            <span className="theme-accent-text font-bold">FIA GT3 HOMOLOGATED</span>
          </div>
        </TiltCard3D>
      </div>
      </div>
      </ScrollReveal>
    </section>
  );
}
