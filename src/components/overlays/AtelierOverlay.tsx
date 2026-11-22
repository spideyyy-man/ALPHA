import React from 'react';
import {
  FINISH_CONFIGS,
  GRILLE_MATERIALS,
  ALPHA_PRODUCTS,
} from '../../data/productData';
import {
  AcousticGrilleMaterial,
  MaterialFinish,
  SpeakerFormFactor,
} from '../../types';
import { MagneticButton } from '../ui/MagneticButton';

interface AtelierOverlayProps {
  mode: 'immersive' | 'flow';
  formFactor: SpeakerFormFactor;
  onSelectFormFactor: (ff: SpeakerFormFactor) => void;
  currentFinish: MaterialFinish;
  onSelectFinish: (finish: MaterialFinish) => void;
  grilleMaterial: AcousticGrilleMaterial;
  onSelectGrilleMaterial: (grille: AcousticGrilleMaterial) => void;
  onAddConfiguredToCart: (config: {
    productId: string;
    name: string;
    price: number;
    finish: MaterialFinish;
    grilleMaterial: AcousticGrilleMaterial;
    categoryLabel: string;
    formFactor: SpeakerFormFactor;
  }) => void;
}

const ATELIER_MODELS: {
  formFactor: SpeakerFormFactor;
  productId: string;
  name: string;
  basePrice: number;
  categoryLabel: string;
}[] = [
  {
    formFactor: 'monolith',
    productId: 'alpha-monolith-01',
    name: 'ALPHA Monolith 01',
    basePrice: 599,
    categoryLabel: 'Premium Wireless',
  },
  {
    formFactor: 'portable',
    productId: 'alpha-nomad-pro',
    name: 'ALPHA Nomad Pro',
    basePrice: 229,
    categoryLabel: 'Outdoor & Waterproof',
  },
  {
    formFactor: 'party',
    productId: 'alpha-titan-800',
    name: 'ALPHA Titan 800',
    basePrice: 849,
    categoryLabel: 'Party Speakers',
  },
  {
    formFactor: 'soundbar',
    productId: 'alpha-arc-atmos',
    name: 'ALPHA Arc Cinema Bar',
    basePrice: 749,
    categoryLabel: 'Soundbars',
  },
];

export const AtelierOverlay: React.FC<AtelierOverlayProps> = ({
  mode,
  formFactor,
  onSelectFormFactor,
  currentFinish,
  onSelectFinish,
  grilleMaterial,
  onSelectGrilleMaterial,
  onAddConfiguredToCart,
}) => {
  const selectedModel =
    ATELIER_MODELS.find((m) => m.formFactor === formFactor) ??
    ATELIER_MODELS[0];
  const selectedFinish =
    FINISH_CONFIGS.find((f) => f.id === currentFinish) ?? FINISH_CONFIGS[0];
  const selectedGrille =
    GRILLE_MATERIALS.find((g) => g.id === grilleMaterial) ??
    GRILLE_MATERIALS[0];

  const totalPrice = selectedModel.basePrice + selectedGrille.priceDelta;

  const handleAdd = () => {
    const product = ALPHA_PRODUCTS.find((p) => p.id === selectedModel.productId);
    onAddConfiguredToCart({
      productId: selectedModel.productId,
      name: product?.name ?? selectedModel.name,
      price: totalPrice,
      finish: currentFinish,
      grilleMaterial,
      categoryLabel: selectedModel.categoryLabel,
      formFactor: selectedModel.formFactor,
    });
  };

  const wrapperClass =
    mode === 'immersive'
      ? 'fixed inset-0 flex flex-col justify-end md:justify-center items-start md:items-end px-4 sm:px-10 lg:px-14 pb-5 md:pt-14 md:pb-0 pointer-events-none opacity-0 invisible'
      : 'relative min-h-screen flex flex-col justify-center px-5 sm:px-10 lg:px-16 py-20 border-t border-[#f1ece2]/10';

  return (
    <section data-overlay="atelier" className={wrapperClass}>
      {mode === 'immersive' && (
        <div
          aria-hidden="true"
          className="md:hidden fixed inset-x-0 bottom-0 h-[44vh] bg-gradient-to-t from-[#0b0e13] via-[#0b0e13]/92 to-transparent pointer-events-none -z-10"
        />
      )}

      <div
        className="w-full md:w-[365px] glass-panel rounded-2xl p-3.5 sm:p-5 flex flex-col pointer-events-auto max-h-[45vh] md:max-h-[86vh]"
        data-lenis-prevent
      >
        <div className="flex-1 min-h-0 overflow-y-auto space-y-2 sm:space-y-2.5 pr-0.5">
          <div>
            <div className="mono-label text-[10px] text-[#f2a33a]">BESPOKE STUDIO</div>
            <h2
              data-split
              className="font-bold uppercase tracking-[-0.025em] text-[#f1ece2] mt-0.5 text-xl sm:text-3xl leading-none"
            >
              Make it yours.
            </h2>
          </div>

        {/* 1. Architecture Selector */}
        <div className="space-y-1.5">
          <div className="mono-label text-[10px] text-[#f1ece2]/55">
            ARCHITECTURE
          </div>
          <div className="flex md:grid md:grid-cols-2 gap-1.5 overflow-x-auto pb-0.5">
            {ATELIER_MODELS.map((m) => {
              const active = m.formFactor === formFactor;
              return (
                <button
                  key={m.formFactor}
                  type="button"
                  data-testid={`config-model-${m.formFactor}`}
                  aria-pressed={active}
                  onClick={() => onSelectFormFactor(m.formFactor)}
                  className={`px-2.5 py-1.5 rounded-xl border text-left whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#f1ece2] text-[#0b0e13] border-[#f1ece2]'
                      : 'bg-[#0b0e13]/50 text-[#f1ece2]/80 border-[#f1ece2]/12 hover:border-[#f1ece2]/40'
                  }`}
                >
                  <div className="text-xs font-bold">{m.name}</div>
                  <div className="mono-label text-[9px] opacity-70">
                    ${m.basePrice}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Anodized Finish Swatches */}
        <div className="space-y-1">
          <div className="mono-label text-[10px] text-[#f1ece2]/55">
            ANODIZED FINISH
          </div>
          <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
            {FINISH_CONFIGS.map((f) => {
              const active = f.id === currentFinish;
              return (
                <button
                  key={f.id}
                  type="button"
                  data-testid={`finish-${f.id}`}
                  aria-pressed={active}
                  aria-label={f.name}
                  onClick={() => onSelectFinish(f.id)}
                  className={`flex items-center gap-2 px-2.5 py-1 rounded-full border whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'border-[#f2a33a] bg-[#f2a33a]/15 text-[#f1ece2]'
                      : 'border-[#f1ece2]/15 text-[#f1ece2]/75 hover:border-[#f1ece2]/40'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/25"
                    style={{ backgroundColor: f.primaryColor }}
                  />
                  <span className="mono-label text-[10px]">{f.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Acoustic Grille */}
        <div className="space-y-1.5">
          <div className="mono-label text-[10px] text-[#f1ece2]/55">
            ACOUSTIC GRILLE
          </div>
          <div className="flex md:flex-col gap-1 overflow-x-auto pb-0.5">
            {GRILLE_MATERIALS.map((g) => {
              const active = g.id === grilleMaterial;
              return (
                <button
                  key={g.id}
                  type="button"
                  data-testid={`grille-${g.id}`}
                  aria-pressed={active}
                  onClick={() => onSelectGrilleMaterial(g.id)}
                  className={`flex items-center justify-between gap-3 px-3 py-1.5 rounded-xl border text-left whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#4a7cf0]/20 border-[#4a7cf0] text-[#f1ece2]'
                      : 'bg-[#0b0e13]/45 border-[#f1ece2]/12 text-[#f1ece2]/75 hover:border-[#f1ece2]/35'
                  }`}
                >
                  <span className="text-xs font-medium">{g.name}</span>
                  <span className="mono-label text-[10px] text-[#f2a33a]">
                    {g.priceDelta > 0 ? `+$${g.priceDelta}` : 'INCLUDED'}
                  </span>
                </button>
              );
            })}
          </div>
          </div>
        </div>

        {/* Summary & Add to Bag (Pinned Bottom Bar so CTA never clips on mobile) */}
        <div className="shrink-0 pt-2.5 mt-2 border-t border-[#f1ece2]/12 space-y-1.5 sm:space-y-2.5">
          <div
            data-testid="config-summary-text"
            className="mono-label text-[10px] text-[#f1ece2]/75 leading-relaxed"
          >
            {`${selectedModel.name} — ${selectedFinish.name} · ${selectedGrille.name}`}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="mono-label text-[9px] text-[#f1ece2]/45">
                BESPOKE TOTAL
              </div>
              <div className="text-2xl font-bold text-[#f1ece2]">
                ${totalPrice}
              </div>
            </div>

            <MagneticButton
              variant="primary"
              showArrow
              onClick={handleAdd}
              data-testid="configurator-add-cart"
            >
              Add custom build
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
};
