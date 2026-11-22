import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShoppingBag,
  Heart,
  Scale,
  Volume2,
  VolumeX,
  Box,
  Layers,
  Menu,
  X,
} from 'lucide-react';
import { STATIONS, StationId } from '../../world/journey';
import { HardwareSubsystem } from '../../types';

interface NavbarProps {
  station: StationId;
  soundEnabled: boolean;
  soundVolume: number;
  onChangeVolume: (val: number) => void;
  onToggleSound: () => void;
  isFallback2D: boolean;
  onToggleFallback: () => void;
  cartCount: number;
  onOpenCart: () => void;
  wishlistCount: number;
  onOpenWishlist: () => void;
  compareCount: number;
  onOpenCompare: () => void;
  activeSubsystem: HardwareSubsystem;
  onResetSubsystem: () => void;
  onNavigateStation: (id: StationId) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  station,
  soundEnabled,
  soundVolume,
  onChangeVolume,
  onToggleSound,
  isFallback2D,
  onToggleFallback,
  cartCount,
  onOpenCart,
  wishlistCount,
  onOpenWishlist,
  compareCount,
  onOpenCompare,
  activeSubsystem,
  onResetSubsystem,
  onNavigateStation,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-6 lg:px-10 py-3.5 pointer-events-none bg-gradient-to-b from-[#0b0e13]/92 via-[#0b0e13]/65 to-transparent">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-3">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => onNavigateStation('silence')}
            className="pointer-events-auto flex items-center gap-2.5 group cursor-pointer"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#f2a33a] shadow-[0_0_12px_rgba(242,163,58,0.85)]" />
            <span className="font-bold tracking-[-0.03em] text-base sm:text-lg text-[#f1ece2]">
              ALPHA
            </span>
          </button>

          {/* Center Station Rail (Desktop) */}
          <nav
            aria-label="World Stations"
            className="pointer-events-auto hidden lg:flex items-center gap-0.5 px-2 py-1.5 rounded-full glass-panel relative isolate shrink-0"
          >
            {STATIONS.map((st) => {
              const active = station === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  data-testid={`nav-station-${st.id}`}
                  onClick={() => onNavigateStation(st.id)}
                  className={`relative px-2.5 py-1.5 rounded-full mono-label text-[10px] whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0b0e13] font-medium'
                      : 'text-[#f1ece2]/70 hover:text-[#f1ece2]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-station-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 360,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-full bg-[#f1ece2] z-0"
                    />
                  )}
                  <span className="relative z-10">{st.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            {activeSubsystem !== 'all' && (
              <button
                type="button"
                onClick={onResetSubsystem}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#f2a33a]/20 border border-[#f2a33a]/60 mono-label text-[10px] text-[#f2a33a] cursor-pointer"
              >
                <span>RESET PART</span>
                <X className="w-3 h-3" />
              </button>
            )}

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Mute Acoustic Engine' : 'Enable Acoustic Engine'}
                data-testid="nav-sound-btn"
                className={`p-2 rounded-full border transition-colors cursor-pointer ${
                  soundEnabled
                    ? 'bg-[#f2a33a]/20 border-[#f2a33a] text-[#f2a33a]'
                    : 'glass-panel text-[#f1ece2]/75 hover:text-[#f1ece2]'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>

              {soundEnabled && (
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={soundVolume}
                  onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                  aria-label="Soundtrack Volume"
                  data-testid="nav-volume-slider"
                  className="hidden sm:block w-14 studio-slider accent-[#f2a33a]"
                />
              )}
            </div>

            <button
              type="button"
              onClick={onToggleFallback}
              aria-label="Toggle 2D Schematic View"
              className={`p-2 rounded-full border transition-colors cursor-pointer ${
                isFallback2D
                  ? 'bg-[#4a7cf0]/25 border-[#4a7cf0] text-[#4a7cf0]'
                  : 'glass-panel text-[#f1ece2]/75 hover:text-[#f1ece2]'
              }`}
            >
              {isFallback2D ? (
                <Box className="w-4 h-4" />
              ) : (
                <Layers className="w-4 h-4" />
              )}
            </button>

            {compareCount > 0 && (
              <button
                type="button"
                data-testid="nav-compare-btn"
                onClick={onOpenCompare}
                aria-label="Open Product Comparison"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full glass-panel mono-label text-[10px] text-[#f2a33a] border-[#f2a33a]/40 cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>{compareCount}</span>
              </button>
            )}

            <button
              type="button"
              data-testid="nav-wishlist-btn"
              onClick={onOpenWishlist}
              aria-label="Open Wishlist"
              className="relative inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full glass-panel text-[#f1ece2]/80 hover:text-[#f1ece2] cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5" />
              <span data-testid="wishlist-count" className="mono-label text-[10px]">
                {wishlistCount}
              </span>
            </button>

            <button
              type="button"
              data-testid="nav-cart-btn"
              onClick={onOpenCart}
              aria-label="Open Shopping Bag"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f1ece2] text-[#0b0e13] hover:bg-[#f2a33a] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span data-testid="cart-count" className="mono-label text-[10px] font-medium">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              data-testid="nav-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Station Menu"
              className="lg:hidden p-2 rounded-full glass-panel text-[#f1ece2] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Journey Progress Line */}
        <div className="max-w-[1600px] mx-auto mt-2.5 h-[1px] bg-[#f1ece2]/10 overflow-hidden">
          <div
            className="h-full w-full origin-left bg-gradient-to-r from-[#f2a33a] to-[#4a7cf0]"
            style={{ transform: 'scaleX(var(--journey, 0))' }}
          />
        </div>
      </header>

      {/* Mobile Full-Screen Station Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0b0e13]/96 flex flex-col justify-between p-6"
          >
            <div className="flex items-center justify-between">
              <span className="mono-label text-[#f2a33a]">
                ALPHA STUDIO
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close Menu"
                className="p-2 rounded-full border border-[#f1ece2]/20 text-[#f1ece2]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {STATIONS.map((st) => {
                const active = station === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigateStation(st.id);
                    }}
                    className={`flex items-baseline justify-between py-3 border-b border-[#f1ece2]/10 text-left ${
                      active ? 'text-[#f2a33a]' : 'text-[#f1ece2]'
                    }`}
                  >
                    <span className="display-l text-3xl">{st.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mono-label text-[#f1ece2]/45 text-[10px]">
              SCROLL OR SELECT A STATION TO TRAVEL THE RESONANCE WORLD
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
