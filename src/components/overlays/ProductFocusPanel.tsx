import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Heart,
  Scale,
  Sliders,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Check,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { ProductItem, MaterialFinish } from '../../types';
import { FINISH_CONFIGS } from '../../data/productData';
import { MagneticButton } from '../ui/MagneticButton';

interface ProductFocusPanelProps {
  product: ProductItem | null;
  focusFinish: MaterialFinish;
  focusCutaway: boolean;
  onChangeFinish: (finish: MaterialFinish) => void;
  onToggleCutaway: () => void;
  onResetRotation: () => void;
  isWishlisted: boolean;
  isCompared: boolean;
  onToggleWishlist: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenFullSpecs: (product: ProductItem) => void;
  onConfigureInAtelier: (product: ProductItem, finish: MaterialFinish) => void;
  onCycleProduct: (delta: number) => void;
  onClose: () => void;
  /** Configurable delay (ms) before automatic return when pointer exits dedicated inspection zone on desktop */
  autoReturnDelayMs?: number;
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
  focusCutaway,
  onChangeFinish,
  onToggleCutaway,
  onResetRotation,
  isWishlisted,
  isCompared,
  onToggleWishlist,
  onToggleCompare,
  onOpenFullSpecs,
  onConfigureInAtelier,
  onCycleProduct,
  onClose,
  autoReturnDelayMs = 1800,
}) => {
  const [autoReturning, setAutoReturning] = useState(false);
  const exitTimerRef = useRef<number | null>(null);
  const hoveringControlRef = useRef(false);
  const hasEnteredZoneRef = useRef(false);
  const openedAtRef = useRef<number>(0);

  const cancelAutoReturn = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    setAutoReturning(false);
  }, []);

  const scheduleAutoReturn = useCallback(() => {
    if (hoveringControlRef.current || exitTimerRef.current !== null) return;
    if (performance.now() - openedAtRef.current < 900) return;
    setAutoReturning(true);
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      setAutoReturning(false);
      onClose();
    }, autoReturnDelayMs);
  }, [autoReturnDelayMs, onClose]);

  useEffect(() => {
    if (!product) {
      cancelAutoReturn();
      hasEnteredZoneRef.current = false;
      hoveringControlRef.current = false;
      return;
    }

    openedAtRef.current = performance.now();
    window.lenis?.stop();

    const onKeyDown = (e: KeyboardEvent) => {
      cancelAutoReturn();
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        onCycleProduct(-1);
      } else if (e.key === 'ArrowRight') {
        onCycleProduct(1);
      }
    };

    const onPointerDown = () => {
      openedAtRef.current = performance.now();
      cancelAutoReturn();
    };

    // Desktop fine-pointer controlled auto-return when pointer exits the dedicated inspection area
    const canHover =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: fine)').matches;

    const onPointerMove = (e: PointerEvent) => {
      if (!canHover || window.innerWidth < 768) return;
      if (e.buttons !== 0 || hoveringControlRef.current) {
        cancelAutoReturn();
        return;
      }
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Dedicated inspection zone covers 3D product stage, top-left control bar, and right drawer;
      // only leaving to the far outer exit margin (top nav bar < 48px or extreme left/bottom edge) arms return
      const insideZone =
        e.clientX >= 18 &&
        e.clientX <= w - 8 &&
        e.clientY >= 48 &&
        e.clientY <= h - 14;

      if (insideZone) {
        hasEnteredZoneRef.current = true;
        cancelAutoReturn();
      } else if (hasEnteredZoneRef.current) {
        scheduleAutoReturn();
      }
    };

    const onDocMouseLeave = () => {
      if (!canHover || window.innerWidth < 768) return;
      if (hasEnteredZoneRef.current && !hoveringControlRef.current) {
        scheduleAutoReturn();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    document.documentElement.addEventListener('mouseleave', onDocMouseLeave);
    return () => {
      cancelAutoReturn();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('mouseleave', onDocMouseLeave);
      window.lenis?.start();
    };
  }, [product, onClose, onCycleProduct, cancelAutoReturn, scheduleAutoReturn]);

  return (
    <AnimatePresence>
      {product && (
        <>
          {/* Persistent, Unmistakable Top-Left Return Control (Desktop & Mobile — Never Trapped) */}
          <motion.div
            key="focus-back-bar"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onPointerEnter={() => {
              hoveringControlRef.current = true;
              cancelAutoReturn();
            }}
            onPointerLeave={() => {
              hoveringControlRef.current = false;
            }}
            className="fixed z-50 top-20 left-4 sm:left-8 flex flex-wrap items-center gap-2 pointer-events-auto"
          >
            <button
              type="button"
              data-testid="focus-back-collection"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#f1ece2] text-[#0b0e13] hover:bg-[#e5dccb] shadow-[0_12px_32px_rgba(0,0,0,0.6)] mono-label text-[10px] font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Collection</span>
              <span className="hidden sm:inline opacity-55 ml-1">ESC</span>
            </button>

            {autoReturning && (
              <span
                data-testid="focus-auto-returning"
                className="px-3 py-2 rounded-full glass-panel mono-label text-[10px] text-[#f2a33a]"
              >
                Returning to Collection…
              </span>
            )}

            <button
              type="button"
              data-testid="focus-cutaway-btn"
              aria-pressed={focusCutaway}
              onClick={onToggleCutaway}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border mono-label text-[10px] transition-colors cursor-pointer ${
                focusCutaway
                  ? 'bg-[#f2a33a]/20 border-[#f2a33a] text-[#f2a33a]'
                  : 'glass-panel text-[#f1ece2]/85 hover:border-[#f2a33a]/60'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{focusCutaway ? 'Assembled View' : 'Internal Cutaway'}</span>
            </button>

            <button
              type="button"
              data-testid="focus-reset-angle"
              onClick={onResetRotation}
              aria-label="Reset 3D Angle"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2.5 rounded-full glass-panel mono-label text-[10px] text-[#f1ece2]/75 hover:text-[#f1ece2] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset View</span>
            </button>
          </motion.div>

          {/* Subtle Bottom-Left Drag Prompt over Open 3D Stage (Desktop) */}
          <motion.div
            key="focus-drag-hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="hidden md:flex fixed z-30 bottom-6 left-8 items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel mono-label text-[10px] text-[#f1ece2]/65 pointer-events-none"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#f2a33a]" />
            <span>DRAG 3D STAGE TO ROTATE · ← / → SWITCH PRODUCT</span>
          </motion.div>

          {/* Editorial Inspection Drawer */}
          <motion.aside
            key="focus-panel"
            data-testid="focus-panel"
            data-lenis-prevent
            onPointerEnter={() => {
              hoveringControlRef.current = true;
              hasEnteredZoneRef.current = true;
              cancelAutoReturn();
            }}
            onPointerLeave={() => {
              hoveringControlRef.current = false;
            }}
            initial={{ opacity: 0, x: 40, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 40, y: 20 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="fixed z-40 bottom-0 left-0 right-0 h-[56vh] md:h-auto md:top-20 md:bottom-5 md:left-auto md:right-6 md:w-[38vw] md:max-w-[490px] glass-panel rounded-t-3xl md:rounded-3xl overflow-y-auto no-scrollbar p-5 sm:p-6 flex flex-col gap-5 pointer-events-auto"
          >
            {/* Header Row */}
            <div className="flex items-start justify-between gap-3 border-b border-[#f1ece2]/10 pb-4">
              <div className="min-w-0">
                <div className="mono-label text-[10px] text-[#f2a33a]">
                  {product.categoryLabel}
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#f1ece2] tracking-[-0.02em] mt-1">
                  {product.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#f1ece2]/68 mt-1 leading-relaxed">
                  {product.tagline}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  data-testid="focus-prev"
                  aria-label="Previous Speaker"
                  onClick={() => onCycleProduct(-1)}
                  className="p-2 rounded-full border border-[#f1ece2]/15 text-[#f1ece2]/80 hover:border-[#f2a33a] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  data-testid="focus-next"
                  aria-label="Next Speaker"
                  onClick={() => onCycleProduct(1)}
                  className="p-2 rounded-full border border-[#f1ece2]/15 text-[#f1ece2]/80 hover:border-[#f2a33a] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Price & Availability */}
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-3xl font-bold text-[#f1ece2]">
                  ${product.price}
                </span>
                {product.compareAtPrice && (
                  <span className="mono-label text-xs text-[#f1ece2]/40 line-through">
                    ${product.compareAtPrice}
                  </span>
                )}
              </div>
              <span className="mono-label text-[10px] text-[#34d399]">
                SKU · {product.sku}
              </span>
            </div>

            {/* Live 3D Finish Swatches */}
            <div className="space-y-2">
              <div className="mono-label text-[10px] text-[#f1ece2]/55">
                ANODIZED FINISH · LIVE ON 3D MODEL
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

            {/* Primary Discovery & Studio Actions (Zero Bag UI) */}
            <div className="flex flex-wrap items-center gap-2">
              <MagneticButton
                variant="primary"
                showArrow
                onClick={() => onConfigureInAtelier(product, focusFinish)}
                data-testid="focus-configure"
                className="flex-1"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Configure in Studio</span>
              </MagneticButton>

              <button
                type="button"
                data-testid="focus-wishlist"
                aria-label="Save Product"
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
                aria-label="Compare Product"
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

            <button
              type="button"
              data-testid="focus-full-specs"
              onClick={() => onOpenFullSpecs(product)}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#f1ece2]/15 hover:border-[#4a7cf0] mono-label text-[10px] text-[#f1ece2] transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#4a7cf0]" />
              <span>Full Technical Specification Sheet</span>
            </button>

            {/* Curated Key Specifications */}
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
                <div className="mono-label text-[9px] text-[#f1ece2]/45">AUTONOMY</div>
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
            </div>

            {/* Engineering Highlights */}
            <ul className="space-y-1.5">
              {product.features.map((feat, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-xs text-[#f1ece2]/80 leading-relaxed"
                >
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

            {/* Bottom explicit Back button for scrolled mobile panel */}
            <button
              type="button"
              data-testid="focus-close"
              onClick={onClose}
              className="w-full py-3 rounded-full border border-[#f1ece2]/20 hover:border-[#f2a33a] mono-label text-[10px] text-[#f1ece2] transition-colors cursor-pointer"
            >
              ← Return to Sound Plaza
            </button>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
