import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, ChevronDown, Grid, Eye } from 'lucide-react';
import { ALPHA_PRODUCTS, PRODUCT_CATEGORIES } from '../../data/productData';
import { ProductCategory, ProductItem } from '../../types';
import { MagneticButton } from '../ui/MagneticButton';
import { KineticText } from '../ui/KineticText';

interface ExhibitionOverlayProps {
  mode: 'immersive' | 'flow';
  activeCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  currentExhibit: number;
  onGoToExhibit: (index: number) => void;
  onFocusCurrent: () => void;
  onOpenIndex: () => void;
  onInspectProduct: (product: ProductItem) => void;
  isFocusActive: boolean;
}

interface EditorialBrief {
  positioning: string;
  differentiator: string;
  specs: { label: string; value: string }[];
}

/**
 * Curated editorial presentation per product derived strictly from verified ALPHA_PRODUCTS catalog specs.
 */
const EDITORIAL_BRIEFS: Record<string, EditorialBrief> = {
  'alpha-monolith-01': {
    positioning: 'Architectural billet wireless reference shaped for full-room poise.',
    differentiator: 'Force-cancelling dual radiators eliminate cabinet resonance at 36 Hz',
    specs: [
      { label: 'OUTPUT', value: '320W Bi-Amp' },
      { label: 'RANGE', value: '36 Hz–24 kHz' },
      { label: 'PLAYTIME', value: '18h / AC' },
    ],
  },
  'alpha-nomad-pro': {
    positioning: 'Buoyant anodized field speaker built for granite, spray, and open air.',
    differentiator: 'IP67 submersible aluminum capsule with 24-hour powerbank output',
    specs: [
      { label: 'OUTPUT', value: '80W Class-D' },
      { label: 'RATING', value: 'IP67 Sealed' },
      { label: 'PLAYTIME', value: '24 Hours' },
    ],
  },
  'alpha-pulse-mini': {
    positioning: 'Pocket-scale machined metal built for desks, carry bags, and vocal clarity.',
    differentiator: '480g waterproof aluminum shell with 15-minute rapid charge',
    specs: [
      { label: 'OUTPUT', value: '40W Peak' },
      { label: 'WEIGHT', value: '480 g' },
      { label: 'PLAYTIME', value: '16 Hours' },
    ],
  },
  'alpha-titan-800': {
    positioning: 'Architectural 800W tower for rooftops, gatherings, and live DJ sets.',
    differentiator: 'Dual 8" woofers delivering 118 dB SPL with XLR/TRS instrument inputs',
    specs: [
      { label: 'OUTPUT', value: '800W / 118 dB' },
      { label: 'LOW END', value: 'Down to 28 Hz' },
      { label: 'PLAYTIME', value: '15h / AC Club' },
    ],
  },
  'alpha-arc-atmos': {
    positioning: 'Eleven-driver brushed aluminum soundbar projecting true cinema height.',
    differentiator: '7.1.2 Dolby Atmos hemisphere with dedicated center dialogue waveguide',
    specs: [
      { label: 'CHANNELS', value: '7.1.2 Atmos' },
      { label: 'OUTPUT', value: '550W · 11 Drivers' },
      { label: 'LINK', value: 'HDMI 2.1 eARC' },
    ],
  },
  'alpha-terra-sub': {
    positioning: 'Seismic low-frequency authority engineered to keep its cabinet dead still.',
    differentiator: 'Opposing dual 10" force-cancelling drivers reaching 22 Hz cleanly',
    specs: [
      { label: 'OUTPUT', value: '450W RMS' },
      { label: 'LOW END', value: '22 Hz–160 Hz' },
      { label: 'SYNC', value: '5.8 GHz Wireless' },
    ],
  },
  'alpha-studio-duo': {
    positioning: 'Phase-matched stereo pair with built-in phono stage for vinyl listening.',
    differentiator: 'Direct turntable phono preamp + uncompressed inter-speaker link',
    specs: [
      { label: 'OUTPUT', value: '640W Stereo' },
      { label: 'RANGE', value: '32 Hz–24 kHz' },
      { label: 'AUDIO', value: '24-bit / 192kHz' },
    ],
  },
  'alpha-iso-dock': {
    positioning: 'CNC aluminum magnetic charging plinth paired with a ballistic carry strap.',
    differentiator: 'Sorbothane acoustic decoupling pads with 45W magnetic pogo charging',
    specs: [
      { label: 'CHARGE', value: '45W USB-C PD' },
      { label: 'WEIGHT', value: '620 g CNC' },
      { label: 'FIT', value: 'Monolith / Nomad' },
    ],
  },
};

export const ExhibitionOverlay: React.FC<ExhibitionOverlayProps> = ({
  mode,
  activeCategory,
  onSelectCategory,
  currentExhibit,
  onGoToExhibit,
  onFocusCurrent,
  onOpenIndex,
  onInspectProduct,
  isFocusActive,
}) => {
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const product = ALPHA_PRODUCTS[currentExhibit] ?? ALPHA_PRODUCTS[0];
  const brief = EDITORIAL_BRIEFS[product.id] ?? {
    positioning: product.tagline,
    differentiator: product.features[0] ?? product.shortSpec,
    specs: [
      { label: 'OUTPUT', value: product.powerOutput },
      { label: 'RANGE', value: product.frequencyResponse },
      { label: 'POWER', value: product.batteryLife },
    ],
  };

  const activeCatLabel =
    PRODUCT_CATEGORIES.find((c) => c.id === activeCategory)?.label ??
    'All Products';
  const prevIdx =
    (currentExhibit - 1 + ALPHA_PRODUCTS.length) % ALPHA_PRODUCTS.length;
  const nextIdx = (currentExhibit + 1) % ALPHA_PRODUCTS.length;

  const wrapperClass =
    mode === 'immersive'
      ? `fixed inset-0 flex flex-col justify-between px-4 sm:px-10 lg:px-14 pt-20 pb-5 pointer-events-none opacity-0 invisible transition-opacity duration-200 ${
          isFocusActive ? '!opacity-0 !pointer-events-none' : ''
        }`
      : 'relative min-h-screen flex flex-col justify-center px-5 sm:px-10 lg:px-16 py-20 border-t border-[#f1ece2]/10';

  const filteredFlowProducts =
    activeCategory === 'all'
      ? ALPHA_PRODUCTS
      : ALPHA_PRODUCTS.filter((p) => p.category === activeCategory);

  return (
    <section
      data-overlay="exhibition"
      aria-hidden={isFocusActive}
      className={wrapperClass}
    >
      {mode === 'immersive' && (
        <div
          aria-hidden="true"
          className="md:hidden fixed inset-x-0 bottom-0 h-[40vh] bg-gradient-to-t from-[#0b0e13] via-[#0b0e13]/92 to-transparent pointer-events-none -z-10"
        />
      )}

      {/* Top Row: Minimal Gallery Header + Translucent Filter Control */}
      <div className="flex items-center justify-between gap-3 pointer-events-auto">
        <div className="shrink-0">
          <div className="mono-label text-[9px] text-[#f1ece2]/45">
            COLLECTION EXHIBITION
          </div>
          <KineticText
            text="Sound Plaza"
            mode="precision"
            as="h2"
            className="font-display font-semibold tracking-[-0.028em] text-[#f1ece2] text-lg sm:text-2xl leading-none mt-0.5"
            scrollControlled
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenIndex}
            data-testid="open-index-btn"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-panel mono-label text-[10px] text-[#f1ece2]/75 hover:text-[#f1ece2] hover:border-[#f1ece2]/35 transition-all cursor-pointer"
          >
            <Grid className="w-3.5 h-3.5 text-[#f1ece2]/70" />
            <span>Directory</span>
          </button>

          <div className="relative">
            <button
              type="button"
              data-testid="filter-dropdown-btn"
              aria-expanded={filterMenuOpen}
              onClick={() => setFilterMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel mono-label text-[10px] text-[#f1ece2]/85 hover:text-[#f1ece2] hover:border-[#f1ece2]/35 transition-all cursor-pointer"
            >
              <span className="text-[#f1ece2] font-medium">{activeCatLabel}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#f1ece2]/60 transition-transform ${
                  filterMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {filterMenuOpen && (
              <div
                data-testid="filter-dropdown-menu"
                className="absolute right-0 mt-2 w-56 glass-panel rounded-2xl p-1.5 shadow-2xl z-30 flex flex-col gap-0.5"
              >
                {PRODUCT_CATEGORIES.map((cat) => {
                  const active = activeCategory === cat.id;
                  const count =
                    cat.id === 'all'
                      ? ALPHA_PRODUCTS.length
                      : ALPHA_PRODUCTS.filter((p) => p.category === cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      data-testid={`filter-${cat.id}`}
                      aria-pressed={active}
                      onClick={() => {
                        onSelectCategory(cat.id);
                        setFilterMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-left mono-label text-[10px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#f1ece2] text-[#0b0e13] font-medium'
                          : 'text-[#f1ece2]/75 hover:bg-[#f1ece2]/10'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className="opacity-55">{count}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Flow Mode Editorial Catalog Grid (No Bag UI) */}
      {mode === 'flow' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pointer-events-auto">
          {filteredFlowProducts.map((p) => {
            const b = EDITORIAL_BRIEFS[p.id];
            return (
              <div
                key={p.id}
                className="studio-card rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="mono-label text-[10px] text-[#f1ece2]/50">
                    {p.categoryLabel}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#f1ece2]">
                    {p.name}
                  </h3>
                  <p className="text-xs text-[#f1ece2]/72 leading-relaxed">
                    {b?.positioning ?? p.tagline}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#f1ece2]/10">
                  <span className="font-display font-bold text-[#f1ece2]">
                    ${p.price}
                  </span>
                  <button
                    type="button"
                    onClick={() => onInspectProduct(p)}
                    className="px-3 py-1.5 rounded-full border border-[#f1ece2]/20 hover:border-[#f1ece2]/50 mono-label text-[10px] text-[#f1ece2] cursor-pointer"
                  >
                    Specification
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Alternating Left/Right Editorial Product Dossier + Carousel Navigation Rail */
        <div
          className={`flex flex-col ${
            currentExhibit % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
          } items-stretch lg:items-end justify-between gap-3 pointer-events-auto transition-all duration-500`}
        >
          {/* Editorial Product Presentation Card (Alternates Left / Right by Product Index) */}
          <motion.div
            key={product.id}
            data-testid="exhibit-caption"
            initial={{
              opacity: 0,
              x: currentExhibit % 2 === 0 ? -24 : 24,
              y: 10,
            }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel rounded-2xl p-4 sm:p-5 w-full lg:max-w-[440px] space-y-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#f1ece2]/50 font-sans tracking-wide">
                <span>
                  {`${String(currentExhibit + 1).padStart(2, '0')} / ${String(
                    ALPHA_PRODUCTS.length
                  ).padStart(2, '0')} · ${product.categoryLabel}`}
                </span>
                <span className="font-display text-base sm:text-lg font-semibold text-[#f1ece2]">
                  ${product.price}
                </span>
              </div>

              <KineticText
                text={product.name}
                mode="precision"
                as="h3"
                scrollKey={product.id}
                className="font-display text-xl sm:text-2xl font-bold text-[#f1ece2] tracking-[-0.025em] truncate block"
              />

              <KineticText
                text={brief.positioning}
                mode="restraint"
                as="p"
                delay={0.06}
                scrollKey={`pos-${product.id}`}
                shimmer={false}
                className="serif-accent text-base sm:text-[17px] text-[#f1ece2]/88 leading-snug block"
              />
            </div>

            {/* Single Primary Differentiator — Refined Editorial Hairline Quote */}
            <p className="hidden sm:block pl-3 border-l border-[#f1ece2]/25 text-xs text-[#f1ece2]/68 leading-relaxed">
              {brief.differentiator}
            </p>

            {/* Three Curated Specifications */}
            <div className="grid grid-cols-3 gap-3 pt-2.5 border-t border-[#f1ece2]/10">
              {brief.specs.map((spec) => (
                <div key={spec.label} className="min-w-0">
                  <div className="text-[10px] tracking-[0.08em] text-[#f1ece2]/42 font-mono">
                    {spec.label}
                  </div>
                  <div className="text-xs font-medium text-[#f1ece2]/90 truncate mt-0.5">
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Opposite Corner Carousel Stepper + Primary 3D Inspection Action */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5">
            <div className="glass-panel rounded-full px-2 py-1.5 flex items-center gap-1.5">
              <button
                type="button"
                data-testid="exhibit-prev"
                aria-label="Previous Speaker"
                onClick={() => onGoToExhibit(prevIdx)}
                className="p-2 rounded-full border border-[#f1ece2]/12 text-[#f1ece2]/80 hover:border-[#f1ece2]/40 hover:text-[#f1ece2] transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="hidden sm:flex items-center gap-1.5 px-2">
                {ALPHA_PRODUCTS.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`Select ${p.name}`}
                    onClick={() => onGoToExhibit(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === currentExhibit
                        ? 'w-5 bg-[#f1ece2]'
                        : 'w-1.5 bg-[#f1ece2]/22 hover:bg-[#f1ece2]/55'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                data-testid="exhibit-next"
                aria-label="Next Speaker"
                onClick={() => onGoToExhibit(nextIdx)}
                className="p-2 rounded-full border border-[#f1ece2]/12 text-[#f1ece2]/80 hover:border-[#f1ece2]/40 hover:text-[#f1ece2] transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <MagneticButton
              variant="primary"
              onClick={onFocusCurrent}
              data-testid="exhibit-view-current"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Inspect in 3D</span>
            </MagneticButton>
          </div>
        </div>
      )}
    </section>
  );
};
