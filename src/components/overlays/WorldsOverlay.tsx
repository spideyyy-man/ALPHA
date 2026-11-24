import React from 'react';
import { Eye, Compass } from 'lucide-react';
import { ALPHA_PRODUCTS } from '../../data/productData';
import { ProductItem } from '../../types';
import { KineticText } from '../ui/KineticText';

export interface PersonaWorldSpec {
  id: 'explorer' | 'creator' | 'social' | 'sanctuary';
  title: string;
  setting: string;
  story: string;
  productIds: string[];
}

export const PERSONA_WORLDS: PersonaWorldSpec[] = [
  {
    id: 'explorer',
    title: 'The Explorer',
    setting: 'Coastal Granite Overlook',
    story: 'Sealed aluminum built for salt spray, granite ridges, and miles beyond power.',
    productIds: ['alpha-nomad-pro', 'alpha-pulse-mini'],
  },
  {
    id: 'creator',
    title: 'The Creator',
    setting: 'Midnight Drafting Loft',
    story: 'Phase-coherent stereo imaging balanced between vinyl grooves and ink work.',
    productIds: ['alpha-studio-duo', 'alpha-iso-dock'],
  },
  {
    id: 'social',
    title: 'The Social One',
    setting: 'Twilight Rooftop Terrace',
    story: '800W of composed headroom carrying open-air evenings from firelight to set time.',
    productIds: ['alpha-titan-800'],
  },
  {
    id: 'sanctuary',
    title: 'The Sanctuary Builder',
    setting: 'Home Cinema Sanctuary',
    story: 'Eleven Atmos channels and 22 Hz weight anchored in quiet architectural warmth.',
    productIds: ['alpha-arc-atmos', 'alpha-terra-sub'],
  },
];

interface WorldsOverlayProps {
  mode: 'immersive' | 'flow';
  worldPhase: number; // 0..3
  onGoToWorld: (phaseIdx: number) => void;
  onLocateInPlaza: (productIndex: number) => void;
  onInspectProduct: (product: ProductItem) => void;
}

export const WorldsOverlay: React.FC<WorldsOverlayProps> = ({
  mode,
  worldPhase,
  onGoToWorld,
  onLocateInPlaza,
  onInspectProduct,
}) => {
  const active = PERSONA_WORLDS[worldPhase] ?? PERSONA_WORLDS[0];
  const primaryProduct =
    ALPHA_PRODUCTS.find((p) => p.id === active.productIds[0]) ?? ALPHA_PRODUCTS[1];
  const primaryIndex = ALPHA_PRODUCTS.findIndex((p) => p.id === primaryProduct.id);
  const secondaryProduct = active.productIds[1]
    ? ALPHA_PRODUCTS.find((p) => p.id === active.productIds[1])
    : null;

  const wrapperClass =
    mode === 'immersive'
      ? 'fixed inset-0 flex flex-col justify-end px-4 sm:px-10 lg:px-14 pb-6 pointer-events-none opacity-0 invisible'
      : 'relative min-h-[75vh] flex flex-col justify-center px-5 sm:px-10 lg:px-14 py-20 border-t border-[#f1ece2]/10';

  return (
    <section data-overlay="worlds" className={wrapperClass}>
      {mode === 'immersive' && (
        <div
          aria-hidden="true"
          className="md:hidden fixed inset-x-0 bottom-0 h-[42vh] bg-gradient-to-t from-[#0b0e13] via-[#0b0e13]/92 to-transparent pointer-events-none -z-10"
        />
      )}

      <div className="max-w-[1440px] mx-auto w-full flex flex-col md:flex-row md:items-end justify-between gap-2.5 md:gap-4">
        {/* Compact Side World Story & Step Switcher with Directional Glide Kinetic Title */}
        <div className="glass-panel rounded-2xl p-3.5 sm:p-5 max-w-md space-y-2 md:space-y-3 pointer-events-auto">
          <div className="flex items-center justify-between gap-2">
            <span className="mono-label text-[9px] sm:text-[10px] text-[#4a7cf0] truncate">
              {`03 / WORLDS · ${active.setting}`}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {PERSONA_WORLDS.map((w, idx) => (
                <button
                  key={w.id}
                  type="button"
                  data-testid={`world-step-${w.id}`}
                  aria-pressed={worldPhase === idx}
                  onClick={() => onGoToWorld(idx)}
                  className={`px-2 py-0.5 rounded-md mono-label text-[10px] border cursor-pointer transition-colors ${
                    worldPhase === idx
                      ? 'bg-[#f2a33a] text-[#0b0e13] border-[#f2a33a] font-medium'
                      : 'border-[#f1ece2]/15 text-[#f1ece2]/65 hover:border-[#f1ece2]/40'
                  }`}
                >
                  {`0${idx + 1}`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <KineticText
              text={active.title}
              mode="glide"
              as="h2"
              scrollKey={active.id}
              dataTestId="world-title"
              className="display-m text-[#f1ece2]"
            />
            <p className="hidden sm:block body text-xs sm:text-sm text-[#f1ece2]/72 mt-1">
              {active.story}
            </p>
          </div>
        </div>

        {/* Inline Product Context Card (Discovery + Inspection, Zero Bag Clutter) */}
        <div className="glass-panel rounded-2xl p-3 sm:p-4 max-w-sm w-full space-y-2 pointer-events-auto">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="hidden sm:block mono-label text-[10px] text-[#f2a33a]">
                {primaryProduct.categoryLabel}
              </div>
              <div className="font-display text-sm sm:text-base font-bold text-[#f1ece2] truncate">
                {primaryProduct.name}
              </div>
              <div className="text-[11px] text-[#f1ece2]/60 truncate">
                {primaryProduct.shortSpec}
              </div>
            </div>
            <div className="font-display font-bold text-sm sm:text-base text-[#f1ece2] shrink-0">
              ${primaryProduct.price}
            </div>
          </div>

          {secondaryProduct && (
            <div className="hidden sm:flex text-[11px] text-[#f1ece2]/65 pt-1.5 border-t border-[#f1ece2]/10 items-center justify-between gap-2">
              <span className="truncate">
                Paired in space:{' '}
                <strong className="text-[#f1ece2]">{secondaryProduct.name}</strong>
              </span>
              <span className="mono-label text-[10px] text-[#f2a33a] shrink-0">
                ${secondaryProduct.price}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              data-testid="world-inspect-product"
              onClick={() => onInspectProduct(primaryProduct)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-[#f1ece2]/20 mono-label text-[10px] text-[#f1ece2] hover:border-[#f2a33a] transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Specs</span>
            </button>
            <button
              type="button"
              data-testid="world-locate-3d"
              onClick={() => onLocateInPlaza(primaryIndex)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#f1ece2] text-[#0b0e13] hover:bg-[#f2a33a] mono-label text-[10px] font-medium transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Inspect in 3D</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
