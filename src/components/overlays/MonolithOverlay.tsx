import React from 'react';
import { Sliders, Layers } from 'lucide-react';
import { ALPHA_PRODUCTS } from '../../data/productData';
import { MagneticButton } from '../ui/MagneticButton';
import { KineticText } from '../ui/KineticText';

interface MonolithOverlayProps {
  mode: 'immersive' | 'flow';
  onInspectCutaway: () => void;
  onCustomizeInStudio: () => void;
  onInspectFullSpecs: () => void;
}

export const MonolithOverlay: React.FC<MonolithOverlayProps> = ({
  mode,
  onInspectCutaway,
  onCustomizeInStudio,
  onInspectFullSpecs,
}) => {
  const monolith = ALPHA_PRODUCTS[0]; // alpha-monolith-01

  const wrapperClass =
    mode === 'immersive'
      ? 'fixed inset-0 flex flex-col justify-end md:justify-center px-5 sm:px-10 lg:px-14 pb-8 md:pb-0 pointer-events-none opacity-0 invisible'
      : 'relative min-h-screen flex flex-col justify-center px-5 sm:px-10 lg:px-14 py-20 border-t border-[#f1ece2]/10';

  return (
    <section data-overlay="monolith" className={wrapperClass}>
      {mode === 'immersive' && (
        <div
          aria-hidden="true"
          className="md:hidden fixed inset-x-0 bottom-0 h-[46vh] bg-gradient-to-t from-[#0b0e13] via-[#0b0e13]/92 to-transparent pointer-events-none -z-10"
        />
      )}

      <div className="max-w-[410px] space-y-3.5 sm:space-y-4 pointer-events-auto">
        <div className="mono-label text-[#f2a33a] tracking-[0.2em]">
          02 / FLAGSHIP REFERENCE
        </div>

        <div>
          <KineticText
            text="Monolith 01"
            mode="weight"
            as="h2"
            className="display-l text-[#f1ece2]"
            scrollControlled
          />
          <p className="serif-accent text-xl sm:text-2xl text-[#f1ece2]/85 mt-1">
            Mass shaped to vanish.
          </p>
        </div>

        <p className="body text-[#f1ece2]/72">
          Extruded from a single block of recycled aluminum with opposing
          force-cancelling bass radiators—36 Hz authority without cabinet rattle.
        </p>

        {/* Three Curated Engineering Anchors (Verified Catalog Data) */}
        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#f1ece2]/12">
          <div>
            <div className="mono-label text-[9px] text-[#f1ece2]/45">OUTPUT</div>
            <div className="text-xs sm:text-sm font-semibold text-[#f1ece2] mt-0.5">
              320W Bi-Amp
            </div>
          </div>
          <div>
            <div className="mono-label text-[9px] text-[#f1ece2]/45">RANGE</div>
            <div className="text-xs sm:text-sm font-semibold text-[#f1ece2] mt-0.5">
              36 Hz–24 kHz
            </div>
          </div>
          <div>
            <div className="mono-label text-[9px] text-[#f1ece2]/45">AUTONOMY</div>
            <div className="text-xs sm:text-sm font-semibold text-[#f1ece2] mt-0.5">
              18h / AC
            </div>
          </div>
        </div>

        {/* Price + Discovery & Studio Actions (No Bag UI) */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-baseline gap-2.5">
            <span className="text-2xl font-display font-bold text-[#f1ece2]">
              ${monolith.price}
            </span>
            {monolith.compareAtPrice && (
              <span className="mono-label text-xs text-[#f1ece2]/38 line-through">
                ${monolith.compareAtPrice}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onInspectFullSpecs}
            data-testid="monolith-specs-btn"
            className="mono-label text-[10px] text-[#f2a33a] hover:text-[#f1ece2] transition-colors cursor-pointer"
          >
            FULL SPECS →
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
          <MagneticButton
            variant="primary"
            showArrow
            onClick={onCustomizeInStudio}
            data-testid="monolith-studio-btn"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Configure in Studio</span>
          </MagneticButton>

          <MagneticButton
            variant="ghost"
            onClick={onInspectCutaway}
            data-testid="monolith-cutaway-btn"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Internal Cutaway</span>
          </MagneticButton>
        </div>
      </div>
    </section>
  );
};
