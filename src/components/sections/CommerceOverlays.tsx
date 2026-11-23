import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ProductItem,
  CartItem,
  MaterialFinish,
} from '../../types';
import { ALPHA_PRODUCTS, FINISH_CONFIGS, GRILLE_MATERIALS } from '../../data/productData';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Star,
  CheckCircle2,
  ShieldAlert,
  Heart,
  Scale,
  PlusCircle,
} from 'lucide-react';

interface CommerceOverlaysProps {
  inspectedProduct: ProductItem | null;
  onCloseInspect: () => void;
  onSync3DStage: (product: ProductItem, finish: MaterialFinish) => void;
  onAddToCart: (product: ProductItem, finish: MaterialFinish) => void;

  cartItems: CartItem[];
  isCartOpen: boolean;
  onCloseCart: () => void;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveCartItem: (cartItemId: string) => void;
  onClearCart: () => void;

  wishlistIds: string[];
  isWishlistOpen: boolean;
  onCloseWishlist: () => void;
  onToggleWishlist: (productId: string) => void;

  compareIds: string[];
  isCompareOpen: boolean;
  onCloseCompare: () => void;
  onToggleCompare: (productId: string) => void;
}

export const CommerceOverlays: React.FC<CommerceOverlaysProps> = ({
  inspectedProduct,
  onCloseInspect,
  onSync3DStage,
  onAddToCart,
  cartItems,
  isCartOpen,
  onCloseCart,
  onUpdateQuantity,
  onRemoveCartItem,
  onClearCart,
  wishlistIds,
  isWishlistOpen,
  onCloseWishlist,
  onToggleWishlist,
  compareIds,
  isCompareOpen,
  onCloseCompare,
  onToggleCompare,
}) => {
  const [modalFinish, setModalFinish] = useState<MaterialFinish>('carbon');
  const [checkoutStep, setCheckoutStep] = useState<'bag' | 'form' | 'done'>(
    'bag'
  );
  const [demoName, setDemoName] = useState('');
  const [demoEmail, setDemoEmail] = useState('');
  const [demoCity, setDemoCity] = useState('');
  const [demoError, setDemoError] = useState<string | null>(null);

  useEffect(() => {
    if (inspectedProduct) {
      setModalFinish(inspectedProduct.defaultFinish);
    }
  }, [inspectedProduct]);

  useEffect(() => {
    if (!isCartOpen) {
      setCheckoutStep('bag');
      setDemoError(null);
    }
  }, [isCartOpen]);

  useEffect(() => {
    if (!inspectedProduct && !isCompareOpen && !isWishlistOpen && !isCartOpen) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (inspectedProduct) onCloseInspect();
      else if (isCompareOpen) onCloseCompare();
      else if (isWishlistOpen) onCloseWishlist();
      else if (isCartOpen) onCloseCart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    inspectedProduct,
    isCompareOpen,
    isWishlistOpen,
    isCartOpen,
    onCloseInspect,
    onCloseCompare,
    onCloseWishlist,
    onCloseCart,
  ]);

  const recommendedAccessory = inspectedProduct?.compatibleAccessoryIds[0]
    ? ALPHA_PRODUCTS.find((p) => p.id === inspectedProduct.compatibleAccessoryIds[0]) ?? null
    : null;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const comparedProducts = ALPHA_PRODUCTS.filter((p) =>
    compareIds.includes(p.id)
  );
  const wishlistedProducts = ALPHA_PRODUCTS.filter((p) =>
    wishlistIds.includes(p.id)
  );

  const handleDemoCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoName.trim() || !demoEmail.includes('@')) {
      setDemoError('Please provide your name and a valid email for the demo preview.');
      return;
    }
    setDemoError(null);
    setCheckoutStep('done');
  };

  return (
    <>
      {/* ========================================================= */}
      {/* 1. PRODUCT DETAIL & 3D INSPECTION MODAL                   */}
      {/* ========================================================= */}
      <AnimatePresence>
        {inspectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto pointer-events-auto"
            onClick={onCloseInspect}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={inspectedProduct.name}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.25 }}
              data-testid="product-detail-modal" data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="studio-panel rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-white/15 space-y-6"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#f2a33a]">
                    {inspectedProduct.categoryLabel} // SKU:{' '}
                    {inspectedProduct.sku}
                  </span>
                  <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#f1ece2] mt-1">
                    {inspectedProduct.name}
                  </h2>
                  <p className="text-sm text-[#b8b2a6] mt-1">
                    {inspectedProduct.tagline}
                  </p>
                </div>
                <button
                  onClick={onCloseInspect}
                  data-testid="close-detail-modal"
                  aria-label="Close product details"
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-[#f1ece2] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Image + Colorway Switcher + Price Action */}
                <div className="md:col-span-5 space-y-4">
                  <div className="relative h-56 rounded-xl overflow-hidden border border-white/10">
                    <img
                      src={inspectedProduct.image}
                      alt={inspectedProduct.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-black/75 text-[10px] font-mono text-[#ff8a4c]">
                      3D STAGE SYNCED TO {inspectedProduct.formFactor.toUpperCase()}
                    </div>
                  </div>

                  {/* Color Selector inside Modal */}
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#a39e93] block mb-2">
                      SELECT COLORWAY (UPDATES 3D VIEWPORT)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {inspectedProduct.availableFinishes.map((fId) => {
                        const fObj = FINISH_CONFIGS.find((f) => f.id === fId);
                        if (!fObj) return null;
                        const active = modalFinish === fId;
                        return (
                          <button
                            key={fId}
                            onClick={() => {
                              setModalFinish(fId);
                              onSync3DStage(inspectedProduct, fId);
                            }}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-2 cursor-pointer ${
                              active
                                ? 'border-[#f2a33a] bg-[#f2a33a]/20 text-white'
                                : 'border-white/10 bg-white/[0.03] text-[#a39e93]'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-white/30"
                              style={{ backgroundColor: fObj.primaryColor }}
                            />
                            <span>{fObj.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-tech font-bold text-[#f1ece2]">
                        ${inspectedProduct.price}
                      </div>
                      <div className="text-[10px] font-mono text-[#f1ece2]/50">
                        In stock · Ships in 48h
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        onAddToCart(inspectedProduct, modalFinish);
                        onCloseInspect();
                      }}
                      data-testid="modal-add-to-cart"
                      className="px-4 py-3 rounded-xl bg-[#f2a33a] hover:bg-[#ffb554] text-white text-xs font-mono font-semibold flex items-center gap-2 cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>ADD TO BAG</span>
                    </button>
                  </div>
                </div>

                {/* Full Technical Specifications & Reviews */}
                <div className="md:col-span-7 space-y-5">
                  <p className="text-xs sm:text-sm text-[#f1ece2]/85 leading-relaxed">
                    {inspectedProduct.description}
                  </p>

                  {/* Specs Table */}
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
                      <span className="text-[10px] font-mono text-[#a39e93] block">
                        POWER OUTPUT
                      </span>
                      <span className="font-semibold text-[#f1ece2]">
                        {inspectedProduct.powerOutput}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
                      <span className="text-[10px] font-mono text-[#a39e93] block">
                        FREQUENCY RESPONSE
                      </span>
                      <span className="font-semibold text-[#f1ece2]">
                        {inspectedProduct.frequencyResponse}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
                      <span className="text-[10px] font-mono text-[#a39e93] block">
                        BATTERY / POWER
                      </span>
                      <span className="font-semibold text-[#f1ece2]">
                        {inspectedProduct.batteryLife}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
                      <span className="text-[10px] font-mono text-[#a39e93] block">
                        WEATHER RATING
                      </span>
                      <span className="font-semibold text-[#f2a33a]">
                        {inspectedProduct.waterproofRating}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
                      <span className="text-[10px] font-mono text-[#a39e93] block">
                        DIMENSIONS
                      </span>
                      <span className="font-mono text-[#f1ece2]">
                        {inspectedProduct.dimensions}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
                      <span className="text-[10px] font-mono text-[#a39e93] block">
                        WEIGHT
                      </span>
                      <span className="font-mono text-[#f1ece2]">
                        {inspectedProduct.weight}
                      </span>
                    </div>
                  </div>

                  {/* Compatible Accessories Bundle (resolved directly from productData) */}
                  {recommendedAccessory && (
                    <div className="p-3.5 rounded-xl bg-[#f2a33a]/10 border border-[#f2a33a]/30 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-[#f2a33a] block">
                          RECOMMENDED PAIRING
                        </span>
                        <span className="text-xs font-semibold text-[#f1ece2]">
                          {`${recommendedAccessory.name} (+$${recommendedAccessory.price})`}
                        </span>
                      </div>
                      <button
                        onClick={() => onAddToCart(recommendedAccessory, recommendedAccessory.defaultFinish)}
                        className="px-3 py-1.5 rounded-lg bg-[#f2a33a] text-black text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>ADD PAIRING</span>
                      </button>
                    </div>
                  )}

                  {/* Reviews Note */}
                  <div className="pt-2 border-t border-white/10">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#f1ece2]/50">
                      Reviews open at launch.
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 2. SIDE-BY-SIDE PRODUCT COMPARISON MODAL                  */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isCompareOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto pointer-events-auto"
            onClick={onCloseCompare}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Acoustic System Comparison"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              data-testid="compare-modal" data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="studio-panel rounded-2xl max-w-5xl w-full max-h-[88vh] overflow-y-auto p-6 border border-white/15 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <Scale className="w-5 h-5 text-[#f2a33a]" />
                  <h2 className="font-display text-2xl font-bold text-[#f1ece2]">
                    Acoustic System Comparison ({comparedProducts.length})
                  </h2>
                </div>
                <button
                  onClick={onCloseCompare}
                  data-testid="close-compare-modal"
                  aria-label="Close comparison modal"
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-[#f1ece2] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {comparedProducts.length === 0 ? (
                <p className="text-sm text-[#a39e93] py-8 text-center">
                  Select up to 3 speakers in the collection to compare specs
                  side-by-side.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {comparedProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono text-[#ff8a4c]">
                            {p.categoryLabel}
                          </span>
                          <button
                            onClick={() => onToggleCompare(p.id)}
                            className="text-[10px] font-mono text-[#a39e93] hover:text-white cursor-pointer"
                          >
                            REMOVE
                          </button>
                        </div>
                        <h3 className="font-display text-lg font-bold text-[#f1ece2]">
                          {p.name}
                        </h3>
                        <div className="text-xl font-tech font-bold text-[#f2a33a]">
                          ${p.price}
                        </div>

                        <dl className="space-y-1.5 text-xs pt-2 border-t border-white/10">
                          <div>
                            <dt className="text-[10px] font-mono text-[#a39e93]">
                              OUTPUT POWER
                            </dt>
                            <dd className="text-[#f1ece2] font-medium">
                              {p.powerOutput}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] font-mono text-[#a39e93]">
                              FREQUENCY RANGE
                            </dt>
                            <dd className="text-[#f1ece2] font-medium">
                              {p.frequencyResponse}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] font-mono text-[#a39e93]">
                              BATTERY / POWER
                            </dt>
                            <dd className="text-[#f1ece2] font-medium">
                              {p.batteryLife}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] font-mono text-[#a39e93]">
                              WEATHER RATING
                            </dt>
                            <dd className="text-[#f2a33a] font-medium">
                              {p.waterproofRating}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[10px] font-mono text-[#a39e93]">
                              DIMENSIONS & WEIGHT
                            </dt>
                            <dd className="text-[#f1ece2] font-mono text-[11px]">
                              {p.dimensions} · {p.weight}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <button
                        onClick={() => {
                          onAddToCart(p, p.defaultFinish);
                          onCloseCompare();
                        }}
                        className="w-full py-2.5 rounded-xl bg-[#f2a33a] hover:bg-[#ffb554] text-white text-xs font-mono font-semibold cursor-pointer"
                      >
                        ADD TO BAG — ${p.price}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 3. WISHLIST SLIDE-OVER DRAWER                             */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isWishlistOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end pointer-events-auto"
            onClick={onCloseWishlist}
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Saved Wishlist"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              data-testid="wishlist-drawer" data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="studio-panel w-full max-w-md h-full p-6 flex flex-col justify-between border-l border-white/15 overflow-y-auto"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-[#f2a33a] fill-[#f2a33a]" />
                    <h2 className="font-display text-lg font-bold text-[#f1ece2]">
                      Saved Wishlist ({wishlistedProducts.length})
                    </h2>
                  </div>
                  <button
                    onClick={onCloseWishlist}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[#f1ece2] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {wishlistedProducts.length === 0 ? (
                  <p className="text-xs text-[#a39e93] py-12 text-center">
                    Your wishlist is empty. Tap the heart icon on any ALPHA
                    speaker to save it for later.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {wishlistedProducts.map((p) => (
                      <div
                        key={p.id}
                        className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-display text-sm font-bold text-[#f1ece2]">
                            {p.name}
                          </div>
                          <div className="text-xs font-mono text-[#f2a33a]">
                            ${p.price} · {p.categoryLabel}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              onAddToCart(p, p.defaultFinish);
                              onCloseWishlist();
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#f2a33a] text-white text-[10px] font-mono font-semibold cursor-pointer"
                          >
                            MOVE TO BAG
                          </button>
                          <button
                            onClick={() => onToggleWishlist(p.id)}
                            className="p-1.5 rounded-lg bg-white/5 text-[#a39e93] hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 4. SHOPPING BAG DRAWER & HONEST DEMO CHECKOUT             */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isCartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end pointer-events-auto"
            onClick={onCloseCart}
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Shopping Bag"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              data-testid="cart-drawer" data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="studio-panel w-full max-w-md h-full p-6 flex flex-col justify-between border-l border-white/15 overflow-y-auto"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag className="w-4 h-4 text-[#f2a33a]" />
                    <h2 className="font-display text-lg font-bold text-[#f1ece2]">
                      {checkoutStep === 'bag'
                        ? `Shopping Bag (${cartItems.reduce((s, i) => s + i.quantity, 0)})`
                        : 'Demo Checkout Preview'}
                    </h2>
                  </div>
                  <button
                    onClick={onCloseCart}
                    data-testid="close-cart-drawer"
                    aria-label="Close shopping bag"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[#f1ece2] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {checkoutStep === 'bag' && (
                  <>
                    {cartItems.length === 0 ? (
                      <div className="py-16 text-center space-y-3">
                        <p className="text-sm text-[#a39e93]">
                          Your ALPHA shopping bag is currently empty.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {cartItems.map((item) => {
                          const finishObj = FINISH_CONFIGS.find(
                            (f) => f.id === item.finish
                          );
                          const grilleObj = GRILLE_MATERIALS.find(
                            (g) => g.id === item.grilleMaterial
                          );
                          return (
                            <div
                              key={item.cartItemId}
                              data-testid={`cart-item-${item.productId}`}
                              className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="font-display text-sm font-bold text-[#f1ece2]">
                                    {item.name}
                                  </div>
                                  <div className="text-[11px] font-mono text-[#a39e93] mt-0.5">
                                    Color: {finishObj?.name || item.finish} ·{' '}
                                    Grille: {grilleObj?.name || item.grilleMaterial}
                                  </div>
                                </div>
                                <button
                                  onClick={() =>
                                    onRemoveCartItem(item.cartItemId)
                                  }
                                  aria-label={`Remove ${item.name}`}
                                  className="text-[#a39e93] hover:text-[#f2a33a] cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                                <div className="inline-flex items-center gap-2 rounded-lg bg-black/40 border border-white/10 px-2 py-1">
                                  <button
                                    onClick={() =>
                                      onUpdateQuantity(item.cartItemId, -1)
                                    }
                                    data-testid={`cart-dec-${item.productId}`}
                                    aria-label="Decrease quantity"
                                    className="text-[#a39e93] hover:text-white cursor-pointer"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span
                                    data-testid={`cart-qty-${item.productId}`}
                                    className="text-xs font-mono text-[#f1ece2] w-5 text-center"
                                  >
                                    {item.quantity}
                                  </span>
                                  <button
                                    onClick={() =>
                                      onUpdateQuantity(item.cartItemId, 1)
                                    }
                                    data-testid={`cart-inc-${item.productId}`}
                                    aria-label="Increase quantity"
                                    className="text-[#a39e93] hover:text-white cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>

                                <div className="font-tech font-bold text-base text-[#f1ece2]">
                                  ${item.price * item.quantity}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}

                {checkoutStep === 'form' && (
                  <form
                    onSubmit={handleDemoCheckoutSubmit}
                    data-testid="checkout-form"
                    className="space-y-4"
                  >
                    <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-start gap-2.5 text-xs text-amber-200">
                      <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                      <span>
                        <strong>DEMO COMMERCE IMPLEMENTATION:</strong> This is a
                        frontend e-commerce demonstration. No real payment or
                        financial transaction will be processed.
                      </span>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase text-[#a39e93] mb-1">
                        FULL NAME *
                      </label>
                      <input
                        data-testid="checkout-name"
                        type="text"
                        required
                        value={demoName}
                        onChange={(e) => setDemoName(e.target.value)}
                        placeholder="Rohan Verma"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-[#f1ece2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase text-[#a39e93] mb-1">
                        EMAIL FOR DEMO SUMMARY *
                      </label>
                      <input
                        data-testid="checkout-email"
                        type="email"
                        required
                        value={demoEmail}
                        onChange={(e) => setDemoEmail(e.target.value)}
                        placeholder="rohan@studio.in"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-[#f1ece2]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase text-[#a39e93] mb-1">
                        DELIVERY CITY
                      </label>
                      <input
                        data-testid="checkout-city"
                        type="text"
                        value={demoCity}
                        onChange={(e) => setDemoCity(e.target.value)}
                        placeholder="Mumbai / Bengaluru / London"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-[#f1ece2]"
                      />
                    </div>

                    {demoError && (
                      <p className="text-xs font-mono text-rose-400">
                        {demoError}
                      </p>
                    )}

                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setCheckoutStep('bag')}
                        className="px-4 py-3 rounded-xl bg-white/5 text-xs font-mono text-[#a39e93] cursor-pointer"
                      >
                        BACK TO BAG
                      </button>
                      <button
                        type="submit"
                        data-testid="checkout-submit"
                        className="flex-1 py-3 rounded-xl bg-[#f2a33a] hover:bg-[#ffb554] text-white text-xs font-mono font-semibold cursor-pointer"
                      >
                        PREVIEW DEMO ORDER (${subtotal})
                      </button>
                    </div>
                  </form>
                )}

                {checkoutStep === 'done' && (
                  <div
                    data-testid="checkout-confirmation"
                    className="p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <h3 className="font-display font-bold text-base text-[#f1ece2]">
                        Demo Checkout Preview Complete
                      </h3>
                    </div>
                    <p className="text-xs text-[#b8b2a6] leading-relaxed">
                      Demo configuration reviewed for{' '}
                      <strong className="text-white">{demoName}</strong> (
                      {demoEmail}). No real payment or charge was executed in
                      this demo environment.
                    </p>
                    <button
                      onClick={() => {
                        onClearCart();
                        onCloseCart();
                      }}
                      className="w-full py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-mono text-[#f1ece2] cursor-pointer"
                    >
                      RESET DEMO BAG & CLOSE
                    </button>
                  </div>
                )}
              </div>

              {/* Cart Drawer Footer */}
              {cartItems.length > 0 && checkoutStep === 'bag' && (
                <div className="pt-4 border-t border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono text-[#a39e93]">
                    <span>EXPRESS SHIPPING</span>
                    <span className="text-[#f2a33a]">COMPLIMENTARY</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase text-[#a39e93]">
                      ESTIMATED TOTAL
                    </span>
                    <span
                      data-testid="cart-subtotal"
                      className="text-2xl font-tech font-bold text-[#f1ece2]"
                    >
                      ${subtotal}
                    </span>
                  </div>
                  <button
                    onClick={() => setCheckoutStep('form')}
                    data-testid="proceed-checkout-btn"
                    className="w-full py-3.5 rounded-xl bg-[#f2a33a] hover:bg-[#ffb554] text-white text-xs font-mono font-semibold tracking-wider cursor-pointer shadow-[0_10px_25px_-5px_rgba(255,77,28,0.45)]"
                  >
                    PROCEED TO DEMO CHECKOUT
                  </button>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

