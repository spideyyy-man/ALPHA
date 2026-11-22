import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Heart,
  Scale,
  Sliders,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Check,
} from 'lucide-react';
import { ProductItem, MaterialFinish } from '../../types';
import { ALPHA_PRODUCTS, FINISH_CONFIGS } from '../../data/productData';
import { MagneticButton } from '../ui/MagneticButton';

interface ProductFocusPanelProps {
  product: ProductItem | null;
  focusFinish: MaterialFinish;
  onChangeFinish: (finish: MaterialFinish) => void;
  isWishlisted: boolean;
  isCompared: boolean;
  onToggleWishlist: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onAddToCart: (product: ProductItem, finish: MaterialFinish) => void;
  onOpenFullSpecs: (product: ProductItem) => void;
  onConfigureInAtelier: (product: ProductItem, finish: MaterialFinish) => void;
  onCycleProduct: (delta: number) => void;
  onClose: () => void;
}

function getFieldImage(productId: string): string {
  if (
    productId === 'alpha-nomad-pro' ||
    productId === 'alpha-pulse-mini' ||
    productId === 'alpha-iso-dock'
  ) {
    return '/images/lifestyle-outdoor.jpg';
  }
  if (productId === 'alpha-titan-800') {
    return '/images/lifestyle-party.jpg';
  }
  if (productId === 'alpha-arc-atmos' || productId === 'alpha-terra-sub') {
    return '/images/lifestyle-home.jpg';
  }
  return '/images/campaign-hero.jpg';
}

export const ProductFocusPanel: React.FC<ProductFocusPanelProps> = ({
  product,
  focusFinish,
  onChangeFinish,
  isWishlisted,
  isCompared,
  onToggleWishlist,
  onToggleCompare,
  onAddToCart,
  onOpenFullSpecs,
  onConfigureInAtelier,
  onCycleProduct,
  onClose,
}) => {
  useEffect(() => {
    if (!product) return;

    window.lenis?.stop();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        onCycleProduct(-1);
      } else if (e.key === 'ArrowRight') {
        onCycleProduct(1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.lenis?.start();
    };
  }, [product, onClose, onCycleProduct]);

  const idx = product
    ? ALPHA_PRODUCTS.findIndex((p) => p.id === product.id)
    : -1;

  return (
    <AnimatePresence>
      {product && (
        <motion.aside
          key="focus-panel"
          data-testid="focus-panel"
          data-lenis-prevent
          initial={{ opacity: 0, x: 40, y: 20 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 40, y: 20 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed z-40 bottom-0 left-0 right-0 h-[62vh] md:h-auto md:top-16 md:bottom-4 md:left-auto md:right-4 md:w-[40vw] md:max-w-[540px] glass-panel rounded-t-3xl md:rounded-3xl overflow-y-auto p-5 sm:p-7 flex flex-col gap-5"
        >
          {/* Header Row */}
          <div className="flex items-start justify-between gap-4 border-b border-[#f1ece2]/10 pb-4">
            <div>
              <div className="mono-label text-[10px] text-[#f2a33a]">
                {`${String(idx + 1).padStart(2, '0')} / 08 · ${product.categoryLabel}`}
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#f1ece2] mt-1">
                {product.name}
              </h3>
              <p className="text-sm text-[#f1ece2]/65 mt-1">
                {product.tagline}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous Speaker"
                onClick={() => onCycleProduct(-1)}
                className="p-2 rounded-full border border-[#f1ece2]/15 text-[#f1ece2]/80 hover:border-[#f2a33a] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next Speaker"
                onClick={() => onCycleProduct(1)}
                className="p-2 rounded-full border border-[#f1ece2]/15 text-[#f1ece2]/80 hover:border-[#f2a33a] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                data-testid="focus-close"
                aria-label="Close Focus Panel"
                onClick={onClose}
                className="p-2 rounded-full border border-[#f1ece2]/20 text-[#f1ece2] hover:bg-[#f1ece2] hover:text-[#0b0e13] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Price & Availability */}
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold text-[#f1ece2]">
                ${product.price}
              </span>
              {product.compareAtPrice && (
                <span className="mono-label text-xs text-[#f1ece2]/40 line-through">
                  ${product.compareAtPrice}
                </span>
              )}
            </div>
            <span className="mono-label text-[10px] text-[#34d399]">
              In stock — demo store, ships in 2–4 days
            </span>
          </div>

          {/* Live 3D Finish Swatches */}
          <div className="space-y-2">
            <div className="mono-label text-[10px] text-[#f1ece2]/55">
              FINISH (LIVE ON 3D MODEL)
            </div>
            <div className="flex flex-wrap gap-2">
              {product.availableFinishes.map((fid) => {
                const cfg = FINISH_CONFIGS.find((f) => f.id === fid);
                if (!cfg) return null;
                const active = focusFinish === fid;
                return (
                  <button
                    key={fid}
                    type="button"
                    data-testid={`focus-finish-${fid}`}
                    aria-pressed={active}
                    onClick={() => onChangeFinish(fid)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border mono-label text-[10px] transition-colors cursor-pointer ${
                      active
                        ? 'border-[#f2a33a] bg-[#f2a33a]/15 text-[#f1ece2]'
                        : 'border-[#f1ece2]/15 text-[#f1ece2]/70 hover:border-[#f1ece2]/40'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-white/25"
                      style={{ backgroundColor: cfg.primaryColor }}
                    />
                    <span>{cfg.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Purchase Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <MagneticButton
              variant="primary"
              showArrow
              onClick={() => onAddToCart(product, focusFinish)}
              data-testid="focus-add-cart"
              className="flex-1"
            >
              {`Add to bag — $${product.price}`}
            </MagneticButton>

            <button
              type="button"
              data-testid="focus-wishlist"
              aria-label="Toggle Wishlist"
              aria-pressed={isWishlisted}
              onClick={() => onToggleWishlist(product.id)}
              className={`p-3 rounded-full border transition-colors cursor-pointer ${
                isWishlisted
                  ? 'border-[#f2a33a] bg-[#f2a33a]/20 text-[#f2a33a]'
                  : 'border-[#f1ece2]/20 text-[#f1ece2]/80 hover:border-[#f1ece2]/50'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              data-testid="focus-compare"
              aria-label="Toggle Compare"
              aria-pressed={isCompared}
              onClick={() => onToggleCompare(product.id)}
              className={`p-3 rounded-full border transition-colors cursor-pointer ${
                isCompared
                  ? 'border-[#4a7cf0] bg-[#4a7cf0]/20 text-[#4a7cf0]'
                  : 'border-[#f1ece2]/20 text-[#f1ece2]/80 hover:border-[#f1ece2]/50'
              }`}
            >
              <Scale className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="focus-configure"
              onClick={() => onConfigureInAtelier(product, focusFinish)}
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#f1ece2]/15 hover:border-[#f2a33a] mono-label text-[10px] text-[#f1ece2] cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-[#f2a33a]" />
              <span>Customize in Atelier</span>
            </button>
            <button
              type="button"
              data-testid="focus-full-specs"
              onClick={() => onOpenFullSpecs(product)}
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#f1ece2]/15 hover:border-[#4a7cf0] mono-label text-[10px] text-[#f1ece2] cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#4a7cf0]" />
              <span>Full Spec Sheet</span>
            </button>
          </div>

          {/* Spec Grid */}
          <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-[#0b0e13]/65 border border-[#f1ece2]/10">
            <div>
              <div className="mono-label text-[9px] text-[#f1ece2]/45">POWER</div>
              <div className="text-xs font-medium text-[#f1ece2] mt-0.5">
                {product.powerOutput}
              </div>
            </div>
            <div>
              <div className="mono-label text-[9px] text-[#f1ece2]/45">FREQUENCY</div>
              <div className="text-xs font-medium text-[#f1ece2] mt-0.5">
                {product.frequencyResponse}
              </div>
            </div>
            <div>
              <div className="mono-label text-[9px] text-[#f1ece2]/45">BATTERY</div>
              <div className="text-xs font-medium text-[#f1ece2] mt-0.5">
                {product.batteryLife}
              </div>
            </div>
            <div>
              <div className="mono-label text-[9px] text-[#f1ece2]/45">WEATHER</div>
              <div className="text-xs font-medium text-[#f1ece2] mt-0.5">
                {product.waterproofRating}
              </div>
            </div>
            <div>
              <div className="mono-label text-[9px] text-[#f1ece2]/45">WIRELESS</div>
              <div className="text-xs font-medium text-[#f1ece2] mt-0.5">
                {product.connectivity}
              </div>
            </div>
            <div>
              <div className="mono-label text-[9px] text-[#f1ece2]/45">DIMENSIONS</div>
              <div className="text-xs font-medium text-[#f1ece2] mt-0.5">
                {product.dimensions} · {product.weight}
              </div>
            </div>
          </div>

          {/* Features */}
          <ul className="space-y-1.5">
            {product.features.map((feat, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-[#f1ece2]/80">
                <Check className="w-3.5 h-3.5 text-[#f2a33a] shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          {/* In the Field Photo */}
          <div className="space-y-2">
            <div className="mono-label text-[10px] text-[#f1ece2]/50">
              IN THE FIELD
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#f1ece2]/10 aspect-[16/9]">
              <img
                src={getFieldImage(product.id)}
                alt={`${product.name} in environment`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="mono-label text-[10px] text-[#f1ece2]/45 border-t border-[#f1ece2]/10 pt-3">
            Reviews open at launch.
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
