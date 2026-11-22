import React, { useState, useEffect } from 'react';
import { HardwareSubsystem } from '../../types';
import { HARDWARE_COMPONENTS } from '../../data/productData';
import { Layers, Waves, Volume2, VolumeX } from 'lucide-react';

interface AnatomySectionProps {
  activeSubsystem: HardwareSubsystem;
  onSelectSubsystem: (sub: HardwareSubsystem) => void;
  manualExplosion: number | null;
  onChangeManualExplosion: (val: number | null) => void;
  frequency: number;
  onFrequencyChange: (freq: number) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const AnatomySection: React.FC<AnatomySectionProps> = ({
  activeSubsystem,
  onSelectSubsystem,
  manualExplosion,
  onChangeManualExplosion,
  frequency,
  onFrequencyChange,
  soundEnabled,
  onToggleSound,
}) => {
  const [localSub, setLocalSub] = useState<HardwareSubsystem>(activeSubsystem);
  const [localFreq, setLocalFreq] = useState<number>(frequency);

  useEffect(() => {
    setLocalSub(activeSubsystem);
  }, [activeSubsystem]);

  useEffect(() => {
    setLocalFreq(frequency);
  }, [frequency]);

  const handleSelect = (sub: HardwareSubsystem) => {
    setLocalSub(sub);
    onSelectSubsystem(sub);
  };

  const handleFreq = (val: number) => {
    setLocalFreq(val);
    onFrequencyChange(val);
  };

  const displayExplosionPct =
    manualExplosion !== null ? Math.round(manualExplosion * 100) : null;

  return (
    <section
      id="engineering"
      className="relative min-h-[155vh] w-full px-6 md:px-12 pt-32 pb-28 flex flex-col justify-between pointer-events-none"
    >
      {/* Top Bilateral Editorial Header + Exploded Scrubber */}
      <div className="max-w-7xl mx-auto w-full flex flex-col lg:flex-row lg:items-end justify-between gap-6 z-20 pointer-events-auto">
        <div className="max-w-lg p-5 sm:p-0 rounded-2xl bg-[#0d0c0b]/80 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none">
          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#ff4d1c]">
            02 // ACOUSTIC ENGINEERING & EXPLODED VIEW
          </span>
          <h2
            style={{ fontSize: 'var(--text-3xl)' }}
            className="font-display font-bold tracking-tight text-[#f5f2eb] mt-2 mb-3 leading-[1.05]"
          >
            Zero Plastic. <br />
            Pure Excursion.
          </h2>
          <p className="text-sm text-[#b8b2a6] leading-relaxed">
            Scroll to separate the 3D speaker into its five core assemblies, or
            use the interactive exploded-view scrubber and subsystem selector to
            inspect the internal neodymium drivers and force-cancelling bass
            radiators.
          </p>
        </div>

        {/* Interactive Exploded-View & Bass Frequency Console */}
        <div className="w-full lg:max-w-md studio-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#ff8a4c] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#ff4d1c]" />
              EXPLODED ASSEMBLY CONTROL
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onChangeManualExplosion(0)}
                data-testid="discover-assemble-btn"
                className="px-2.5 py-1 rounded bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-[10px] font-mono text-[#f5f2eb] cursor-pointer"
              >
                ASSEMBLE
              </button>
              <button
                onClick={() => onChangeManualExplosion(1)}
                data-testid="discover-explode-btn"
                className="px-2.5 py-1 rounded bg-[#ff4d1c]/20 hover:bg-[#ff4d1c]/30 border border-[#ff4d1c]/50 text-[10px] font-mono text-[#ff8a4c] cursor-pointer"
              >
                EXPLODE 100%
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              data-testid="explode-slider"
              type="range"
              min="0"
              max="1"
              step="0.02"
              value={manualExplosion ?? 0.75}
              onChange={(e) =>
                onChangeManualExplosion(parseFloat(e.target.value))
              }
              className="w-full studio-slider cursor-pointer"
              aria-label="Exploded view separation scrubber"
            />
            <span className="text-xs font-mono text-[#d4a359] w-14 text-right shrink-0">
              {displayExplosionPct !== null
                ? `${displayExplosionPct}%`
                : 'SCROLL'}
            </span>
          </div>

          {/* Live Bass Wavefield & Driver Excursion Modulator */}
          <div className="pt-3 border-t border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#a39e93] flex items-center gap-1.5">
                <Waves className="w-3.5 h-3.5 text-[#d4a359]" />
                DRIVER EXCURSION & WAVEFIELD
              </span>
              <div className="flex items-center gap-2">
                <span
                  data-testid="wavefield-freq"
                  className="font-tech text-lg font-bold text-[#ff4d1c]"
                >
                  {localFreq.toFixed(1)}
                </span>
                <span className="text-[10px] font-mono text-[#a39e93]">Hz</span>
                <button
                  onClick={onToggleSound}
                  className="p-1 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[#f5f2eb] cursor-pointer"
                  title="Toggle sound-reactive driver pulse"
                >
                  {soundEnabled ? (
                    <Volume2 className="w-3 h-3 text-[#ff4d1c]" />
                  ) : (
                    <VolumeX className="w-3 h-3 text-[#a39e93]" />
                  )}
                </button>
              </div>
            </div>
            <input
              data-testid="wavefield-slider"
              type="range"
              min="1.0"
              max="6.0"
              step="0.1"
              value={localFreq}
              onChange={(e) => handleFreq(parseFloat(e.target.value))}
              className="w-full studio-slider cursor-pointer"
              aria-label="Acoustic wave frequency modulator"
            />
          </div>
        </div>
      </div>

      {/* Bottom Bilateral 5-Part Hardware Callout Grid Flanking the 3D Stage */}
      <div className="max-w-7xl mx-auto w-full z-20 pointer-events-auto mt-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {HARDWARE_COMPONENTS.map((comp) => {
            const isSelected = localSub === comp.subsystem;
            return (
              <button
                key={comp.step}
                onClick={() =>
                  handleSelect(isSelected ? 'all' : comp.subsystem)
                }
                aria-pressed={isSelected}
                data-testid={`component-${comp.subsystem}`}
                className={`p-4 rounded-xl text-left studio-panel transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'border-[#ff4d1c] bg-[#ff4d1c]/15 shadow-[0_0_24px_rgba(255,77,28,0.22)]'
                    : 'hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span
                    className={
                      isSelected ? 'text-[#ff4d1c] font-bold' : 'text-[#a39e93]'
                    }
                  >
                    {comp.step} // PART
                  </span>
                  <span className="text-[#d4a359]">{comp.role}</span>
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#f5f2eb] mb-1">
                    {comp.title}
                  </h3>
                  <p className="text-xs text-[#b8b2a6] leading-relaxed">
                    {comp.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
