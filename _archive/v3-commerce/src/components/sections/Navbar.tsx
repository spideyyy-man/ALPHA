import React from 'react';
import {
  Volume2,
  VolumeX,
  Eye,
  Layers,
  RotateCcw,
  ShoppingBag,
  Heart,
  Scale,
} from 'lucide-react';
import { HardwareSubsystem } from '../../types';
import { SUBSYSTEM_LABELS } from '../../data/productData';

interface NavbarProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  isFallback2D: boolean;
  onToggleFallback: () => void;
  activeSubsystem: HardwareSubsystem;
  onResetSubsystem: () => void;
  cartCount: number;
  wishlistCount: number;
  compareCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenCompare: () => void;
  onNavigate: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  soundEnabled,
  onToggleSound,
  isFallback2D,
  onToggleFallback,
  activeSubsystem,
  onResetSubsystem,
  cartCount,
  wishlistCount,
  compareCount,
  onOpenCart,
  onOpenWishlist,
  onOpenCompare,
  onNavigate,
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 md:px-10 py-3.5 pointer-events-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between py-2 px-3 sm:py-2.5 sm:px-4 rounded-xl studio-panel pointer-events-auto">
        {/* ALPHA Brand Mark */}
        <div className="flex items-center gap-3 sm:gap-6 shrink-0">
          <button
            onClick={() => onNavigate('hero')}
            className="flex items-center gap-3 text-left cursor-pointer group"
          >
            <div className="w-7 h-7 rounded-md bg-[#ff4d1c] text-white flex items-center justify-center font-display font-bold text-xs tracking-tighter shadow-[0_0_15px_rgba(255,77,28,0.5)] group-hover:scale-105 transition-transform">
              α
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display font-bold tracking-tight text-sm text-[#f5f2eb]">
                ALPHA
              </span>
              <span className="text-[10px] font-mono text-[#a39e93] tracking-[0.18em] hidden sm:inline uppercase">
                ACOUSTICS
              </span>
            </div>
          </button>

          {/* Editorial Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 text-xs font-mono text-[#a39e93]">
            <button
              onClick={() => onNavigate('engineering')}
              className="hover:text-[#f5f2eb] transition-colors cursor-pointer"
            >
              ENGINEERING
            </button>
            <button
              onClick={() => onNavigate('configurator')}
              className="hover:text-[#f5f2eb] transition-colors cursor-pointer"
            >
              3D BESPOKE
            </button>
            <button
              onClick={() => onNavigate('collection')}
              className="hover:text-[#f5f2eb] transition-colors cursor-pointer"
            >
              COLLECTION
            </button>
            <button
              onClick={() => onNavigate('campaign')}
              className="hover:text-[#f5f2eb] transition-colors cursor-pointer"
            >
              CAMPAIGN
            </button>
            <button
              onClick={() => onNavigate('support')}
              className="hover:text-[#f5f2eb] transition-colors cursor-pointer"
            >
              SUPPORT
            </button>
          </nav>
        </div>

        {/* Center Subsystem Isolation Pill */}
        {activeSubsystem !== 'all' && (
          <div className="hidden md:flex items-center">
            <button
              onClick={onResetSubsystem}
              className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#ff4d1c]/15 border border-[#ff4d1c]/40 text-[10px] font-mono tracking-widest text-[#ff8a4c] hover:bg-[#ff4d1c]/25 transition-colors cursor-pointer"
              title="Reset 3D component isolation"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff4d1c] animate-pulse" />
              <span>{SUBSYSTEM_LABELS[activeSubsystem]}</span>
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Right E-Commerce & 3D Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={onToggleFallback}
            className="px-2 sm:px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] text-[#f5f2eb]/75 hover:text-white transition-colors text-[11px] font-mono flex items-center gap-1.5 border border-white/10 cursor-pointer"
            title={isFallback2D ? 'Switch to 3D WebGL' : 'Switch to 2D Schematic'}
            aria-label="Toggle 2D Schematic View"
          >
            {isFallback2D ? (
              <>
                <Layers className="w-3.5 h-3.5 text-[#ff4d1c]" />
                <span className="hidden sm:inline">3D</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-white/60" />
                <span className="hidden sm:inline">2D</span>
              </>
            )}
          </button>

          <button
            onClick={onToggleSound}
            className={`px-2 sm:px-2.5 py-1.5 rounded-lg transition-colors border flex items-center gap-1.5 text-[11px] font-mono cursor-pointer ${
              soundEnabled
                ? 'bg-[#ff4d1c]/20 border-[#ff4d1c]/50 text-[#ff8a4c]'
                : 'bg-white/[0.04] hover:bg-white/[0.09] border-white/10 text-white/65 hover:text-white'
            }`}
            aria-label="Toggle Audio"
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#ff4d1c]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? 'BASS LIVE' : 'SOUND'}
            </span>
          </button>

          {/* Compare Button */}
          {compareCount > 0 && (
            <button
              onClick={onOpenCompare}
              data-testid="nav-compare-btn"
              className="px-2 sm:px-2.5 py-1.5 rounded-lg bg-[#d4a359]/15 border border-[#d4a359]/40 text-[#d4a359] text-[11px] font-mono flex items-center gap-1 cursor-pointer hover:bg-[#d4a359]/25 transition-colors"
              title="Compare selected speakers"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{compareCount}</span>
            </button>
          )}

          {/* Wishlist Button */}
          <button
            onClick={onOpenWishlist}
            data-testid="nav-wishlist-btn"
            aria-label="Open Wishlist"
            className="relative px-2 sm:px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[#f5f2eb]/80 hover:text-white text-[11px] font-mono flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                wishlistCount > 0 ? 'fill-[#ff4d1c] text-[#ff4d1c]' : ''
              }`}
            />
            {wishlistCount > 0 && (
              <span data-testid="wishlist-count">{wishlistCount}</span>
            )}
          </button>

          {/* Shopping Bag Drawer Trigger */}
          <button
            onClick={onOpenCart}
            data-testid="nav-cart-btn"
            aria-label="Open Shopping Cart"
            className="px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-[#ff4d1c] hover:bg-[#ff6238] text-white transition-colors text-[11px] font-mono font-semibold tracking-wider flex items-center gap-1.5 sm:gap-2 cursor-pointer shadow-[0_6px_20px_rgba(255,77,28,0.35)]"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden xs:inline sm:inline">BAG</span>
            <span
              data-testid="cart-count"
              className="px-1.5 py-0.2 rounded bg-black/30 text-[10px]"
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
