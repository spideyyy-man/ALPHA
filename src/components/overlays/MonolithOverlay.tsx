import React from 'react';
import { ALPHA_PRODUCTS } from '../../data/productData';
import { MagneticButton } from '../ui/MagneticButton';
import { StationId } from '../../world/journey';

interface MonolithOverlayProps {
  mode: 'immersive' | 'flow';
  onAddMonolith: () => void;
  onGoToStation: (id: StationId) => void;
}

export const MonolithOverlay: React.FC<MonolithOverlayProps> = ({
  mode,
  onAddMonolith,
  onGoToStation,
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
          className="md:hidden fixed inset-x-0 bottom-0 h-[46vh] bg-gradient-to-t from-[#0b0e13] via-[#0b0e13]/90 to-transparent pointer-events-none -z-10"
        />
      )}

      <div className="max-w-md space-y-2.5 sm:space-y-4 pointer-events-auto">
        <div className="mono-label text-[#f2a33a]">FLAGSHIP SERIES</div>

        <div>
          <h2 data-split className="display-l text-[#f1ece2]">
            Monolith 01
          </h2>
          <p className="serif-accent text-xl sm:text-2xl text-[#f1ece2]/80 mt-1">
            Machined aluminium that moves a room.
          </p>
        </div>

        {/* Product Spec Facts */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-3 border-t border-[#f1ece2]/10">
          <div>
            <div className="mono-label text-[10px] text-[#f1ece2]/45">OUTPUT</div>
            <div className="text-xs sm:text-sm font-medium text-[#f1ece2] mt-0.5">
              {monolith.powerOutput}
            </div>
          </div>
          <div>
            <div className="mono-label text-[10px] text-[#f1ece2]/45">RESPONSE</div>
            <div className="text-xs sm:text-sm font-medium text-[#f1ece2] mt-0.5">
              {monolith.frequencyResponse}
            </div>
          </div>
          <div>
            <div className="mono-label text-[10px] text-[#f1ece2]/45">WIRELESS</div>
            <div className="text-xs sm:text-sm font-medium text-[#f1ece2] mt-0.5">
              Wi-Fi 6 · AirPlay 2 · BT 5.4
            </div>
          </div>
          <div>
            <div className="mono-label text-[10px] text-[#f1ece2]/45">POWER</div>
            <div className="text-xs sm:text-sm font-medium text-[#f1ece2] mt-0.5">
              {monolith.batteryLife}
            </div>
          </div>
        </div>

        {/* Price & Actions */}
        <div className="flex items-baseline gap-3 pt-1">
          <span className="text-2xl font-bold text-[#f1ece2]">
            ${monolith.price}
          </span>
          {monolith.compareAtPrice && (
            <span className="mono-label text-xs text-[#f1ece2]/40 line-through">
              ${monolith.compareAtPrice}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <MagneticButton
            variant="primary"
            showArrow
            onClick={onAddMonolith}
            data-testid="monolith-add-cart"
          >
            {`Add to bag — $${monolith.price}`}
          </MagneticButton>
          <MagneticButton
            variant="ghost"
            onClick={() => onGoToStation('inside')}
            data-testid="monolith-look-inside"
          >
            Explore 5 parts
          </MagneticButton>
        </div>
      </div>
    </section>
  );
};
