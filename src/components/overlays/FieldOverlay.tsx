import React from 'react';

interface FieldOverlayProps {
  mode: 'immersive' | 'flow';
  soundEnabled: boolean;
}

export const FieldOverlay: React.FC<FieldOverlayProps> = ({
  mode,
  soundEnabled,
}) => {
  const wrapperClass =
    mode === 'immersive'
      ? 'fixed inset-0 flex flex-col justify-end md:justify-start px-5 sm:px-10 lg:px-14 pb-8 md:pt-28 pointer-events-none opacity-0 invisible'
      : 'relative min-h-[60vh] flex flex-col justify-center px-5 sm:px-10 lg:px-14 py-20 border-t border-[#f1ece2]/10';

  return (
    <section data-overlay="field" className={wrapperClass}>
      {mode === 'immersive' && (
        <div
          aria-hidden="true"
          className="md:hidden fixed inset-x-0 bottom-0 h-[38vh] bg-gradient-to-t from-[#0b0e13] via-[#0b0e13]/88 to-transparent pointer-events-none -z-10"
        />
      )}

      <div className="max-w-md space-y-3 pointer-events-auto">
        <div className="mono-label text-[#4a7cf0]">SPATIAL SOUNDSTAGE</div>

        <div>
          <h2 data-split className="display-l text-[#f1ece2]">
            Sound in 360°.
          </h2>
          <p className="serif-accent text-xl sm:text-2xl text-[#f2a33a] mt-0.5">
            Harmonic dispersion through architecture.
          </p>
        </div>

        <p className="body text-[#f1ece2]/72">
          Move across the acoustic prism to sweep directivity and watch harmonic
          wavefronts expand into the collection hall.
        </p>

        <div
          data-testid="field-readout"
          className="mono-label text-[10px] text-[#f1ece2]/50 pt-1"
        >
          {soundEnabled
            ? 'LIVE AUDIO SIGNAL · HARMONIC PRISM ACTIVE'
            : 'ACOUSTIC DISPERSION · 360° PRISM FIELD'}
        </div>
      </div>
    </section>
  );
};
