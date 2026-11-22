import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ProductItem,
  ProductCategory,
  SortOption,
  MaterialFinish,
} from '../../types';
import {
  ALPHA_PRODUCTS,
  PRODUCT_CATEGORIES,
  FINISH_CONFIGS,
} from '../../data/productData';
import {
  Search,
  ShoppingBag,
  Heart,
  Scale,
  Star,
  Eye,
  X,
} from 'lucide-react';

interface CollectionSectionProps {
  onAddToCart: (product: ProductItem, finish?: MaterialFinish) => void;
  onInspectProduct: (product: ProductItem) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  compareIds: string[];
  onToggleCompare: (productId: string) => void;
  onOpenCompareModal: () => void;
}

export const CollectionSection: React.FC<CollectionSectionProps> = ({
  onAddToCart,
  onInspectProduct,
  wishlistIds,
  onToggleWishlist,
  compareIds,
  onToggleCompare,
  onOpenCompareModal,
}) => {
  const [activeCategory, setActiveCategory] =
    useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = ALPHA_PRODUCTS.filter((p) => {
      const matchesCat =
        activeCategory === 'all' || p.category === activeCategory;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.shortSpec.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [activeCategory, searchQuery, sortBy]);

  return (
    <section
      id="collection"
      className="relative min-h-screen w-full px-6 md:px-12 py-28 bg-[#0d0c0b]/85 backdrop-blur-md border-t border-white/10 pointer-events-auto z-20"
    >
      <div className="max-w-7xl mx-auto">
        {/* Editorial Collection Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#ff4d1c]">
              04 // THE COMPLETE ACOUSTIC LINEUP
            </span>
            <h2
              style={{ fontSize: 'var(--text-3xl)' }}
              className="font-display font-bold tracking-tight text-[#f5f2eb] mt-2 leading-[1.05]"
            >
              Engineered for Every Space.
            </h2>
          </div>

          <p className="text-sm text-[#b8b2a6] max-w-md leading-relaxed">
            Explore portable Bluetooth capsules, IP67 outdoor speakers,
            800-watt party systems, wireless home monitors, Dolby Atmos
            soundbars, and subwoofers. Click any system to preview its 3D
            architecture.
          </p>
        </div>

        {/* Search, Category Filter Bar & Sort Controls */}
        <div className="studio-panel rounded-2xl p-4 sm:p-5 mb-8 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#a39e93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                data-testid="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search speakers, IP67 waterproof, soundbar, 800W..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-[#f5f2eb] placeholder-[#a39e93]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4d1c]"
                aria-label="Search ALPHA audio products"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a39e93] hover:text-white cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort Selector & Compare Bar */}
            <div className="flex flex-wrap items-center gap-3">
              {compareIds.length > 0 && (
                <button
                  onClick={onOpenCompareModal}
                  data-testid="open-compare-modal-btn"
                  className="px-3.5 py-2 rounded-xl bg-[#d4a359]/20 border border-[#d4a359]/50 text-[#d4a359] text-xs font-mono font-semibold flex items-center gap-2 cursor-pointer hover:bg-[#d4a359]/30 transition-colors"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>COMPARE ({compareIds.length}/3)</span>
                </button>
              )}

              <div className="flex items-center gap-2">
                <label
                  htmlFor="catalog-sort-select"
                  className="text-[10px] font-mono uppercase tracking-wider text-[#a39e93]"
                >
                  SORT:
                </label>
                <select
                  id="catalog-sort-select"
                  data-testid="catalog-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs font-mono text-[#f5f2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4d1c] cursor-pointer"
                >
                  <option value="featured">Featured Flagships</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Customer Rating</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10">
            {PRODUCT_CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  aria-pressed={isSelected}
                  data-testid={`filter-${cat.id}`}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-mono tracking-wider transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-[#ff4d1c] border-[#ff4d1c] text-white font-semibold shadow-[0_4px_14px_rgba(255,77,28,0.35)]'
                      : 'bg-white/[0.03] border-white/10 text-[#a39e93] hover:text-white hover:border-white/25'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="studio-panel rounded-2xl p-12 text-center space-y-3">
            <p className="font-display text-xl text-[#f5f2eb]">
              No audio systems matched &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="px-4 py-2 rounded-lg bg-[#ff4d1c] text-white text-xs font-mono cursor-pointer"
            >
              RESET FILTERS
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <AnimatePresence>
              {filteredProducts.map((product) => {
                const isWishlisted = wishlistIds.includes(product.id);
                const isCompared = compareIds.includes(product.id);

                return (
                  <motion.article
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.22 }}
                    key={product.id}
                    data-testid={`product-card-${product.id}`}
                    className="studio-card rounded-2xl overflow-hidden flex flex-col justify-between group"
                  >
                    <div>
                      {/* Image Container with Quick Actions */}
                      <div className="relative h-52 w-full overflow-hidden bg-[#141210]">
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#12100e] via-transparent to-black/30" />

                        {/* Top Badge + Wishlist / Compare Buttons */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          {product.badge ? (
                            <span className="px-2.5 py-1 rounded-md bg-[#ff4d1c] text-white text-[9px] font-mono font-semibold tracking-wider uppercase shadow">
                              {product.badge}
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md text-[#a39e93] text-[9px] font-mono tracking-wider uppercase border border-white/10">
                              {product.categoryLabel}
                            </span>
                          )}

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => onToggleCompare(product.id)}
                              data-testid={`compare-${product.id}`}
                              aria-pressed={isCompared}
                              title="Add to side-by-side comparison"
                              className={`p-2 rounded-lg backdrop-blur-md border transition-colors cursor-pointer ${
                                isCompared
                                  ? 'bg-[#d4a359] border-[#d4a359] text-black'
                                  : 'bg-black/60 border-white/15 text-white/75 hover:text-white'
                              }`}
                            >
                              <Scale className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => onToggleWishlist(product.id)}
                              data-testid={`wishlist-${product.id}`}
                              aria-pressed={isWishlisted}
                              title="Save to wishlist"
                              className={`p-2 rounded-lg backdrop-blur-md border transition-colors cursor-pointer ${
                                isWishlisted
                                  ? 'bg-[#ff4d1c]/25 border-[#ff4d1c] text-[#ff4d1c]'
                                  : 'bg-black/60 border-white/15 text-white/75 hover:text-white'
                              }`}
                            >
                              <Heart
                                className={`w-3.5 h-3.5 ${
                                  isWishlisted ? 'fill-[#ff4d1c]' : ''
                                }`}
                              />
                            </button>
                          </div>
                        </div>

                        {/* Bottom Image Overlay: 3D Inspect Trigger */}
                        <button
                          onClick={() => onInspectProduct(product)}
                          data-testid={`inspect-${product.id}`}
                          className="absolute bottom-3 right-3 px-2.5 py-1.5 rounded-lg bg-black/75 hover:bg-[#ff4d1c] text-[#f5f2eb] hover:text-white border border-white/15 text-[10px] font-mono flex items-center gap-1.5 transition-colors cursor-pointer backdrop-blur-md"
                        >
                          <Eye className="w-3 h-3" />
                          <span>3D & SPECS</span>
                        </button>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#a39e93]">
                          <span>{product.categoryLabel}</span>
                          <span className="flex items-center gap-1 text-[#d4a359]">
                            <Star className="w-3 h-3 fill-[#d4a359]" />
                            {product.rating} ({product.reviewCount})
                          </span>
                        </div>

                        <button
                          onClick={() => onInspectProduct(product)}
                          className="text-left group/title cursor-pointer block"
                        >
                          <h3 className="font-display text-lg font-bold text-[#f5f2eb] group-hover/title:text-[#ff8a4c] transition-colors">
                            {product.name}
                          </h3>
                        </button>

                        <p className="text-xs text-[#b8b2a6] line-clamp-2 leading-relaxed">
                          {product.tagline}
                        </p>

                        <div className="text-[10px] font-mono text-[#d4a359] pt-1">
                          {product.shortSpec}
                        </div>

                        {/* Available Finish Swatches */}
                        <div className="flex items-center gap-1.5 pt-1">
                          {product.availableFinishes.map((fId) => {
                            const fObj = FINISH_CONFIGS.find(
                              (f) => f.id === fId
                            );
                            if (!fObj) return null;
                            return (
                              <span
                                key={fId}
                                title={fObj.name}
                                className="w-3.5 h-3.5 rounded-full border border-white/30"
                                style={{ backgroundColor: fObj.primaryColor }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Card Footer: Price & Add to Cart */}
                    <div className="px-5 pb-5 pt-3 border-t border-white/[0.07] flex items-center justify-between gap-3">
                      <div>
                        <div className="text-lg font-tech font-bold text-[#f5f2eb]">
                          ${product.price}
                          {product.compareAtPrice && (
                            <span className="text-xs font-mono text-[#a39e93] line-through ml-1.5 font-normal">
                              ${product.compareAtPrice}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => onAddToCart(product)}
                        data-testid={`add-cart-${product.id}`}
                        className="px-3.5 py-2 rounded-xl bg-[#ff4d1c] hover:bg-[#ff6238] text-white text-[11px] font-mono font-semibold tracking-wider flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>ADD TO BAG</span>
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
};
