import React from 'react';
import { MagneticButton } from '../ui/MagneticButton';

interface SilenceOverlayProps {
  mode: 'immersive' | 'flow';
  onOpenIndex: () => void;
}

export const SilenceOverlay: React.FC<SilenceOverlayProps> = ({
  mode,
  onOpenIndex,
}) => {
  const wrapperClass =
    mode === 'immersive'
      ? 'fixed inset-0 flex flex-col justify-end md:justify-center px-5 sm:px-10 lg:px-16 pb-10 md:pb-0 pointer-events-none'
      : 'relative min-h-screen flex flex-col justify-center px-5 sm:px-10 lg:px-16 pt-28 pb-16';

  return (
    <section data-overlay="silence" className={wrapperClass}>
      {/* Mobile bottom scrim */}
      {mode === 'immersive' && (
        <div
          aria-hidden="true"
          className="md:hidden fixed inset-x-0 bottom-0 h-[42vh] bg-gradient-to-t from-[#0b0e13] via-[#0b0e13]/85 to-transparent pointer-events-none -z-10"
        />
      )}

      <div className="max-w-lg space-y-4 pointer-events-auto">
        <div className="mono-label text-[#f2a33a]">
          ALPHA SOUND SYSTEMS
        </div>

        <h1 className="text-[#f1ece2]">
          <span data-split className="block display-xl">
            Sound begins
          </span>
          <span
            data-split
            className="block serif-accent text-[clamp(2rem,4.5vw,3.9rem)] leading-[0.98] text-[#f2a33a] mt-1"
          >
            in silence.
          </span>
        </h1>

        <p className="body text-[#f1ece2]/75 max-w-md">
          Move across the acoustic chamber to shape the waves, then scroll through
          the gallery of sculpted ALPHA sound systems.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <MagneticButton
            variant="primary"
            showArrow
            onClick={onOpenIndex}
            data-testid="silence-shop-btn"
          >
            Explore the catalog
          </MagneticButton>

          {mode === 'immersive' && (
            <div className="flex items-center gap-2.5 mono-label text-[10px] text-[#f1ece2]/50">
              <span className="relative w-8 h-[1px] bg-[#f1ece2]/25 overflow-hidden">
                <span className="absolute inset-0 bg-[#f2a33a] animate-pulse" />
              </span>
              <span>SCROLL TO ENTER</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
