import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX, ChevronLeft, ChevronRight } from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../../data/productData';
import { HardwareSubsystem, MaterialFinish } from '../../types';
import { world } from '../../world/state';
import { acousticEngine } from '../../utils/audioEngine';
import { Fallback2D } from '../3d/Fallback2D';

interface InsideOverlayProps {
  mode: 'immersive' | 'flow';
  finish: MaterialFinish;
  scrollPhase: number; // 0..4 driven by scroll progress
  activeSubsystem: HardwareSubsystem;
  onSelectSubsystem: (sub: HardwareSubsystem) => void;
  onGoToPhase: (phaseIdx: number) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const InsideOverlay: React.FC<InsideOverlayProps> = ({
  mode,
  finish,
  scrollPhase,
  activeSubsystem,
  onSelectSubsystem,
  onGoToPhase,
  soundEnabled,
  onToggleSound,
}) => {
  const [explodeValue, setExplodeValue] = useState<number>(
    world.explosionOverride ?? 0.9
  );
  const [isAutoExplode, setIsAutoExplode] = useState<boolean>(
    world.explosionOverride === null
  );
  const [freq, setFreq] = useState<number>(world.frequency);

  const activeIndex =
    activeSubsystem !== 'all'
      ? Math.max(
          0,
          HARDWARE_COMPONENTS.findIndex((c) => c.subsystem === activeSubsystem)
        )
      : scrollPhase;

  const activeComp =
    HARDWARE_COMPONENTS[activeIndex] ?? HARDWARE_COMPONENTS[0];

  const wrapperClass =
    mode === 'immersive'
      ? 'fixed inset-0 flex flex-col justify-end md:justify-center px-4 sm:px-10 lg:px-14 pb-5 md:pb-0 pointer-events-none opacity-0 invisible'
      : 'relative min-h-screen flex flex-col justify-center px-5 sm:px-10 lg:px-14 py-20 border-t border-[#f1ece2]/10';

  const handleExplodeChange = (val: number) => {
    setExplodeValue(val);
    setIsAutoExplode(false);
    world.explosionOverride = val;
  };

  const handleAutoReset = () => {
    setIsAutoExplode(true);
    world.explosionOverride = null;
  };

  const handleFreqChange = (val: number) => {
    setFreq(val);
    world.frequency = val;
    acousticEngine.setFrequency(val);
  };

  return (
    <section data-overlay="inside" className={wrapperClass}>
      {mode === 'immersive' && (
        <div
          aria-hidden="true"
          className="md:hidden fixed inset-x-0 bottom-0 h-[40vh] bg-gradient-to-t from-[#0b0e13] via-[#0b0e13]/92 to-transparent pointer-events-none -z-10"
        />
      )}

      <div className="w-full max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Side-Aligned Five-Stage Explanation Panel (supports 3D fan-out, never covers it) */}
        <div
          className="lg:col-span-4 md:max-w-[345px] glass-panel rounded-2xl p-4 sm:p-5 space-y-3 pointer-events-auto max-h-[38vh] md:max-h-[82vh] overflow-y-auto no-scrollbar"
          data-lenis-prevent
        >
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2">
            <span className="mono-label text-[#4a7cf0] whitespace-nowrap">
              PART {activeComp.step} / 05
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="breakdown-prev"
                aria-label="Previous Part"
                onClick={() => {
                  const prev = Math.max(0, activeIndex - 1);
                  onSelectSubsystem(HARDWARE_COMPONENTS[prev].subsystem);
                  onGoToPhase(prev);
                }}
                disabled={activeIndex <= 0}
                className="p-1 rounded-full border border-[#f1ece2]/15 text-[#f1ece2]/75 disabled:opacity-25 hover:border-[#f2a33a] cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                data-testid="breakdown-next"
                aria-label="Next Part"
                onClick={() => {
                  const next = Math.min(HARDWARE_COMPONENTS.length - 1, activeIndex + 1);
                  onSelectSubsystem(HARDWARE_COMPONENTS[next].subsystem);
                  onGoToPhase(next);
                }}
                disabled={activeIndex >= HARDWARE_COMPONENTS.length - 1}
                className="p-1 rounded-full border border-[#f1ece2]/15 text-[#f1ece2]/75 disabled:opacity-25 hover:border-[#f2a33a] cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                data-testid="inside-sound-toggle"
                onClick={onToggleSound}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full mono-label text-[10px] border transition-colors cursor-pointer ${
                  soundEnabled
                    ? 'bg-[#f2a33a]/20 border-[#f2a33a] text-[#f2a33a]'
                    : 'border-[#f1ece2]/15 text-[#f1ece2]/70 hover:border-[#f1ece2]/45'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="w-3 h-3" />
                ) : (
                  <VolumeX className="w-3 h-3" />
                )}
                <span>{soundEnabled ? 'AUDIO ON' : 'AUDIO'}</span>
              </button>
            </div>
          </div>

          {/* Interactive 5-Stage Step Selector Strip */}
          <div className="grid grid-cols-5 gap-1.5">
            {HARDWARE_COMPONENTS.map((comp, idx) => {
              const isManualSelected = activeSubsystem === comp.subsystem;
              const isHighlighted = activeIndex === idx;
              return (
                <button
                  key={comp.subsystem}
                  type="button"
                  data-testid={`component-${comp.subsystem}`}
                  aria-pressed={isManualSelected}
                  onClick={() => {
                    if (isManualSelected) {
                      onSelectSubsystem('all');
                    } else {
                      onSelectSubsystem(comp.subsystem);
                      onGoToPhase(idx);
                    }
                  }}
                  className={`py-1.5 rounded-lg border mono-label text-[10px] transition-all cursor-pointer ${
                    isHighlighted
                      ? 'bg-[#f2a33a] text-[#0b0e13] border-[#f2a33a] font-medium'
                      : 'bg-[#0b0e13]/45 text-[#f1ece2]/65 border-[#f1ece2]/12 hover:border-[#f1ece2]/35'
                  }`}
                >
                  {comp.step}
                </button>
              );
            })}
          </div>

          {/* Scroll-Synchronized Component Explanation Card */}
          <motion.div
            key={activeComp.subsystem}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            data-testid="breakdown-phase-card"
            className="space-y-2 py-2 border-y border-[#f1ece2]/10"
          >
            <div className="mono-label text-[10px] text-[#f2a33a]">
              {activeComp.role}
            </div>
            <h2
              data-testid="breakdown-phase-title"
              className="text-xl sm:text-2xl font-bold text-[#f1ece2] leading-tight"
            >
              {activeComp.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#f1ece2]/75 leading-relaxed">
              {activeComp.description}
            </p>
          </motion.div>

          {/* Compact Separation & Modulation Sliders */}
          <div className="space-y-2.5">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="mono-label text-[10px] text-[#f1ece2]/55">
                  SEPARATION
                </span>
                <button
                  type="button"
                  data-testid="discover-assemble-btn"
                  onClick={handleAutoReset}
                  className={`px-2 py-0.5 rounded-full mono-label text-[9px] border cursor-pointer ${
                    isAutoExplode
                      ? 'bg-[#f1ece2] text-[#0b0e13] border-[#f1ece2]'
                      : 'border-[#f1ece2]/25 text-[#f1ece2]/75'
                  }`}
                >
                  Auto
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explodeValue}
                onChange={(e) => handleExplodeChange(parseFloat(e.target.value))}
                data-testid="explode-slider"
                aria-label="Assembly Separation"
                className="w-full studio-slider"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="mono-label text-[10px] text-[#f1ece2]/55">
                  MODULATION
                </span>
                <span className="mono-label text-[10px] text-[#f2a33a]">
                  <span data-testid="wavefield-freq">{freq.toFixed(1)}</span> HZ
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                step={0.1}
                value={freq}
                onChange={(e) => handleFreqChange(parseFloat(e.target.value))}
                data-testid="wavefield-slider"
                aria-label="Resonance Frequency"
                className="w-full studio-slider"
              />
            </div>
          </div>
        </div>

        {/* 2D Vector Schematic when in flow mode */}
        {mode === 'flow' && (
          <div className="lg:col-span-8 pointer-events-auto">
            <Fallback2D
              finish={finish}
              explosionProgress={isAutoExplode ? 0.72 : explodeValue}
            />
          </div>
        )}
      </div>
    </section>
  );
};
