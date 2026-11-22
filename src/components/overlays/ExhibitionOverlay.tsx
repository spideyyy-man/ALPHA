import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ChevronDown, Grid, Eye } from 'lucide-react';
import { ALPHA_PRODUCTS, PRODUCT_CATEGORIES } from '../../data/productData';
import { ProductCategory, ProductItem } from '../../types';
import { MagneticButton } from '../ui/MagneticButton';

interface ExhibitionOverlayProps {
  mode: 'immersive' | 'flow';
  activeCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  currentExhibit: number;
  onGoToExhibit: (index: number) => void;
  onFocusCurrent: () => void;
  onOpenIndex: () => void;
  onAddToCart: (product: ProductItem) => void;
  onInspectProduct: (product: ProductItem) => void;
}

export const ExhibitionOverlay: React.FC<ExhibitionOverlayProps> = ({
  mode,
  activeCategory,
  onSelectCategory,
  currentExhibit,
  onGoToExhibit,
  onFocusCurrent,
  onOpenIndex,
  onAddToCart,
  onInspectProduct,
}) => {
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const product = ALPHA_PRODUCTS[currentExhibit] ?? ALPHA_PRODUCTS[0];
  const activeCatLabel =
    PRODUCT_CATEGORIES.find((c) => c.id === activeCategory)?.label ??
    'All Products';
  const prevIdx = Math.max(0, currentExhibit - 1);
  const nextIdx = Math.min(ALPHA_PRODUCTS.length - 1, currentExhibit + 1);

  const wrapperClass =
    mode === 'immersive'
      ? 'fixed inset-0 flex flex-col justify-between px-4 sm:px-10 lg:px-14 pt-16 pb-5 pointer-events-none opacity-0 invisible'
      : 'relative min-h-screen flex flex-col justify-center px-5 sm:px-10 lg:px-16 py-20 border-t border-[#f1ece2]/10';

  const filteredFlowProducts =
    activeCategory === 'all'
      ? ALPHA_PRODUCTS
      : ALPHA_PRODUCTS.filter((p) => p.category === activeCategory);

  return (
    <section data-overlay="exhibition" className={wrapperClass}>
      {mode === 'immersive' && (
        <div
          aria-hidden="true"
          className="md:hidden fixed inset-x-0 bottom-0 h-[36vh] bg-gradient-to-t from-[#0b0e13] via-[#0b0e13]/88 to-transparent pointer-events-none -z-10"
        />
      )}

      {/* Top Row: Clean Showroom Header + Compact Dropdown Category Filter */}
      <div className="flex items-center justify-between gap-3 pointer-events-auto">
        <div className="shrink-0">
          <div className="mono-label text-[10px] text-[#4a7cf0]">
            ALPHA COLLECTION
          </div>
          <h2
            data-split
            className="font-bold uppercase tracking-[-0.025em] text-[#f1ece2] text-xl sm:text-3xl leading-none mt-0.5"
          >
            Sound Plaza
          </h2>
        </div>

        <div className="relative">
          <button
            type="button"
            data-testid="filter-dropdown-btn"
            aria-expanded={filterMenuOpen}
            onClick={() => setFilterMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full glass-panel mono-label text-[10px] text-[#f1ece2] hover:border-[#f2a33a]/60 transition-colors cursor-pointer"
          >
            <span className="text-[#f1ece2]/55">SERIES:</span>
            <span className="text-[#f2a33a] font-medium">{activeCatLabel}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#f1ece2]/70 transition-transform ${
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
                        : 'text-[#f1ece2]/80 hover:bg-[#f1ece2]/10'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="opacity-60">{count}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Flow Mode Inline Catalog */}
      {mode === 'flow' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pointer-events-auto">
          {filteredFlowProducts.map((p) => (
            <div
              key={p.id}
              className="studio-card rounded-2xl p-4 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="mono-label text-[10px] text-[#f2a33a]">
                  {p.categoryLabel}
                </div>
                <h3 className="text-lg font-bold text-[#f1ece2] mt-1">
                  {p.name}
                </h3>
                <p className="text-xs text-[#f1ece2]/65 mt-1">{p.tagline}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#f1ece2]/10">
                <span className="font-bold text-[#f1ece2]">${p.price}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectProduct(p)}
                    className="px-2.5 py-1 rounded-full border border-[#f1ece2]/20 mono-label text-[10px] text-[#f1ece2]"
                  >
                    Specs
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToCart(p)}
                    className="px-2.5 py-1 rounded-full bg-[#f1ece2] text-[#0b0e13] mono-label text-[10px] font-medium"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Bottom Exhibition Dock (Smooth Active Product Transition) */
        <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-3 pointer-events-auto">
          <div
            data-testid="exhibit-caption"
            className="glass-panel rounded-2xl p-3.5 sm:p-4 flex items-center justify-between gap-4 sm:min-w-[330px] max-w-md"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="min-w-0"
              >
                <div className="mono-label text-[10px] text-[#f2a33a]">
                  {`${String(currentExhibit + 1).padStart(2, '0')} / ${String(
                    ALPHA_PRODUCTS.length
                  ).padStart(2, '0')} · ${product.categoryLabel}`}
                </div>
                <div className="text-base sm:text-lg font-bold text-[#f1ece2] mt-0.5 truncate">
                  {product.name}
                </div>
                <div className="text-xs text-[#f1ece2]/60 truncate">
                  {product.tagline}
                </div>
                <div className="mono-label text-xs text-[#f1ece2] mt-1">
                  ${product.price}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                data-testid="exhibit-prev"
                aria-label="Previous Speaker"
                onClick={() => onGoToExhibit(prevIdx)}
                disabled={currentExhibit === 0}
                className="p-2 rounded-full border border-[#f1ece2]/20 text-[#f1ece2] disabled:opacity-30 hover:border-[#f2a33a] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                data-testid="exhibit-next"
                aria-label="Next Speaker"
                onClick={() => onGoToExhibit(nextIdx)}
                disabled={currentExhibit === ALPHA_PRODUCTS.length - 1}
                className="p-2 rounded-full border border-[#f1ece2]/20 text-[#f1ece2] disabled:opacity-30 hover:border-[#f2a33a] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <MagneticButton
              variant="primary"
              onClick={onFocusCurrent}
              data-testid="exhibit-view-current"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Inspect in 3D</span>
            </MagneticButton>
            <MagneticButton
              variant="secondary"
              onClick={onOpenIndex}
              data-testid="open-index-btn"
            >
              <Grid className="w-3.5 h-3.5" />
              <span>All 8 Products</span>
            </MagneticButton>
          </div>
        </div>
      )}
    </section>
  );
};
