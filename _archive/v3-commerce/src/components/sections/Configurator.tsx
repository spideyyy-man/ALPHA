import React, { useState, useEffect } from 'react';
import {
  MaterialFinish,
  AcousticGrilleMaterial,
  SpeakerFormFactor,
} from '../../types';
import {
  FINISH_CONFIGS,
  GRILLE_MATERIALS,
  ALPHA_PRODUCTS,
} from '../../data/productData';
import { Check, ShoppingBag, Sparkles } from 'lucide-react';

interface ConfiguratorProps {
  currentFinish: MaterialFinish;
  onSelectFinish: (finish: MaterialFinish) => void;
  grilleMaterial: AcousticGrilleMaterial;
  onSelectGrilleMaterial: (g: AcousticGrilleMaterial) => void;
  formFactor: SpeakerFormFactor;
  onSelectFormFactor: (ff: SpeakerFormFactor) => void;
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

const CONFIGURABLE_MODELS: {
  formFactor: SpeakerFormFactor;
  productId: string;
  name: string;
  basePrice: number;
  categoryLabel: string;
  spec: string;
}[] = [
  {
    formFactor: 'monolith',
    productId: 'alpha-monolith-01',
    name: 'ALPHA Monolith 01',
    basePrice: 599,
    categoryLabel: 'Premium Wireless',
    spec: '320W Room-Filling Wireless',
  },
  {
    formFactor: 'portable',
    productId: 'alpha-nomad-pro',
    name: 'ALPHA Nomad Pro',
    basePrice: 229,
    categoryLabel: 'Outdoor & Waterproof',
    spec: '80W IP67 Waterproof Capsule',
  },
  {
    formFactor: 'party',
    productId: 'alpha-titan-800',
    name: 'ALPHA Titan 800',
    basePrice: 849,
    categoryLabel: 'Party Speakers',
    spec: '800W Dual-Woofer Party Tower',
  },
  {
    formFactor: 'soundbar',
    productId: 'alpha-arc-atmos',
    name: 'ALPHA Arc Cinema Bar',
    basePrice: 749,
    categoryLabel: 'Soundbars',
    spec: '550W 7.1.2 Dolby Atmos Bar',
  },
];

export const Configurator: React.FC<ConfiguratorProps> = ({
  currentFinish,
  onSelectFinish,
  grilleMaterial,
  onSelectGrilleMaterial,
  formFactor,
  onSelectFormFactor,
  onAddConfiguredToCart,
}) => {
  const [selectedFinish, setSelectedFinish] =
    useState<MaterialFinish>(currentFinish);
  const [selectedGrille, setSelectedGrille] =
    useState<AcousticGrilleMaterial>(grilleMaterial);
  const [selectedFF, setSelectedFF] = useState<SpeakerFormFactor>(formFactor);
  const [addedToast, setAddedToast] = useState(false);

  useEffect(() => {
    setSelectedFinish(currentFinish);
  }, [currentFinish]);

  useEffect(() => {
    setSelectedGrille(grilleMaterial);
  }, [grilleMaterial]);

  useEffect(() => {
    setSelectedFF(formFactor);
  }, [formFactor]);

  const handleFinish = (f: MaterialFinish) => {
    setSelectedFinish(f);
    onSelectFinish(f);
  };

  const handleGrille = (g: AcousticGrilleMaterial) => {
    setSelectedGrille(g);
    onSelectGrilleMaterial(g);
  };

  const handleFF = (ff: SpeakerFormFactor) => {
    setSelectedFF(ff);
    onSelectFormFactor(ff);
  };

  const activeModel =
    CONFIGURABLE_MODELS.find((m) => m.formFactor === selectedFF) ??
    CONFIGURABLE_MODELS[0];
  const activeFinishObj =
    FINISH_CONFIGS.find((f) => f.id === selectedFinish) ?? FINISH_CONFIGS[0];
  const activeGrilleObj =
    GRILLE_MATERIALS.find((g) => g.id === selectedGrille) ??
    GRILLE_MATERIALS[0];

  const totalPrice = activeModel.basePrice + activeGrilleObj.priceDelta;

  const handleAddClick = () => {
    const prod =
      ALPHA_PRODUCTS.find((p) => p.id === activeModel.productId) ??
      ALPHA_PRODUCTS[0];
    onAddConfiguredToCart({
      productId: prod.id,
      name: `${activeModel.name} (${activeFinishObj.name})`,
      price: totalPrice,
      finish: selectedFinish,
      grilleMaterial: selectedGrille,
      categoryLabel: activeModel.categoryLabel,
      formFactor: selectedFF,
    });
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2200);
  };

  return (
    <section
      id="configurator"
      className="relative min-h-screen w-full px-6 md:px-12 py-28 flex flex-col justify-center pointer-events-none"
    >
      <div className="max-w-xl z-20 pointer-events-auto">
        <div className="p-4 sm:p-0 rounded-2xl bg-[#0d0c0b]/80 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none mb-6">
          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#ff4d1c]">
            03 // 3D BESPOKE CONFIGURATOR STUDIO
          </span>
          <h2
            style={{ fontSize: 'var(--text-3xl)' }}
            className="font-display font-bold tracking-tight text-[#f5f2eb] mt-2 mb-3 leading-[1.05]"
          >
            Craft Your Speaker.
          </h2>
          <p className="text-sm text-[#b8b2a6] leading-relaxed">
            Select your speaker architecture, anodized alloy colorway, and
            acoustic grille material. Watch the 3D model update in real time and
            add your bespoke build directly to your shopping bag.
          </p>
        </div>

        <div className="studio-panel rounded-2xl p-5 sm:p-6 space-y-6">
          {/* 1. Select 3D Speaker Form Factor */}
          <div>
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-[#a39e93] mb-2.5">
              <span>01 // SELECT SPEAKER ARCHITECTURE</span>
              <span className="text-[#d4a359]">{activeModel.spec}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CONFIGURABLE_MODELS.map((m) => {
                const isSelected = selectedFF === m.formFactor;
                return (
                  <button
                    key={m.formFactor}
                    onClick={() => handleFF(m.formFactor)}
                    aria-pressed={isSelected}
                    data-testid={`config-model-${m.formFactor}`}
                    className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#ff4d1c]/20 border-[#ff4d1c] text-[#f5f2eb]'
                        : 'bg-white/[0.02] border-white/10 text-[#a39e93] hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs sm:text-sm font-semibold text-[#f5f2eb]">
                        {m.name}
                      </span>
                      <span className="text-xs font-mono text-[#d4a359]">
                        ${m.basePrice}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-[#a39e93] mt-0.5">
                      {m.categoryLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Select Anodized Colorway */}
          <div>
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-[#a39e93] mb-2.5">
              <span>02 // ANODIZED ALLOY COLORWAY</span>
              <span className="text-[#ff8a4c]">{activeFinishObj.name}</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {FINISH_CONFIGS.map((f) => {
                const isSelected = selectedFinish === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => handleFinish(f.id)}
                    aria-pressed={isSelected}
                    data-testid={`finish-${f.id}`}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#ff4d1c] bg-[#ff4d1c]/15 shadow-[0_0_20px_rgba(255,77,28,0.22)]'
                        : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                    }`}
                  >
                    <div
                      className="w-7 h-7 rounded-full border border-white/30 flex items-center justify-center"
                      style={{ backgroundColor: f.primaryColor }}
                    >
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: f.ringColor }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-center text-[#f5f2eb] leading-tight">
                      {f.name.split(' ')[1] || f.name}
                    </span>
                    {isSelected && (
                      <span className="text-[8px] font-mono text-[#ff8a4c]">
                        ACTIVE
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#b8b2a6] mt-2">
              {activeFinishObj.subtitle}
            </p>
          </div>

          {/* 3. Select Acoustic Grille Material */}
          <div>
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-[#a39e93] mb-2.5">
              <span>03 // ACOUSTIC GRILLE & SURFACE</span>
              <span className="text-[#d4a359]">
                {activeGrilleObj.priceDelta === 0
                  ? 'INCLUDED'
                  : `+$${activeGrilleObj.priceDelta}`}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {GRILLE_MATERIALS.map((g) => {
                const isSelected = selectedGrille === g.id;
                return (
                  <button
                    key={g.id}
                    onClick={() => handleGrille(g.id)}
                    aria-pressed={isSelected}
                    data-testid={`grille-${g.id}`}
                    className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#d4a359]/20 border-[#d4a359] text-[#f5f2eb]'
                        : 'bg-white/[0.02] border-white/10 text-[#a39e93] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-semibold text-[#f5f2eb]">
                        {g.name}
                      </span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[#d4a359] shrink-0" />
                      )}
                    </div>
                    <div className="text-[10px] font-mono text-[#d4a359] mt-1">
                      {g.priceDelta === 0 ? 'Standard' : `+$${g.priceDelta}`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Summary & Add to Bag CTA */}
          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#a39e93] flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#ff4d1c]" />
                BESPOKE CONFIGURATION
              </div>
              <div
                data-testid="config-summary-text"
                className="text-xs sm:text-sm font-medium text-[#f5f2eb] mt-0.5"
              >
                {activeModel.name} · {activeFinishObj.name} ·{' '}
                {activeGrilleObj.name}
              </div>
              <div className="text-xl font-tech font-bold text-[#ff4d1c] mt-1">
                ${totalPrice}{' '}
                <span className="text-[10px] font-mono font-normal text-[#a39e93]">
                  USD · IN STOCK
                </span>
              </div>
            </div>

            <button
              onClick={handleAddClick}
              data-testid="configurator-add-cart"
              className="px-5 py-3.5 rounded-xl bg-[#ff4d1c] hover:bg-[#ff6238] text-white font-mono text-xs font-semibold tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-[0_10px_25px_-5px_rgba(255,77,28,0.45)] shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {addedToast ? 'ADDED TO BAG ✓' : `ADD TO BAG — $${totalPrice}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
