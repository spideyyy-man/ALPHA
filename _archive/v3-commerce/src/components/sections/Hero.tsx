import React, { useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { SpeakerFormFactor, MaterialFinish } from '../../types';
import {
  ArrowDown,
  ShoppingBag,
  Sliders,
  Volume2,
  Move,
  ShieldCheck,
} from 'lucide-react';

gsap.registerPlugin(useGSAP);

interface HeroProps {
  formFactor: SpeakerFormFactor;
  onChangeFormFactor: (ff: SpeakerFormFactor, finish?: MaterialFinish) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onShopCollectionClick: () => void;
  onCustomizeClick: () => void;
  onQuickAddFlagship: () => void;
}

const HERO_MODELS: {
  id: SpeakerFormFactor;
  label: string;
  sub: string;
  price: string;
  finish: MaterialFinish;
}[] = [
  {
    id: 'monolith',
    label: 'Monolith 01',
    sub: 'Wireless Architectural',
    price: '$599',
    finish: 'carbon',
  },
  {
    id: 'portable',
    label: 'Nomad Pro',
    sub: 'IP67 Waterproof Portable',
    price: '$229',
    finish: 'olive',
  },
  {
    id: 'party',
    label: 'Titan 800',
    sub: '800W Party Tower',
    price: '$849',
    finish: 'vermilion',
  },
  {
    id: 'soundbar',
    label: 'Arc Atmos',
    sub: '7.1.2 Cinema Bar',
    price: '$749',
    finish: 'titanium',
  },
];

export const Hero: React.FC<HeroProps> = ({
  formFactor,
  onChangeFormFactor,
  soundEnabled,
  onToggleSound,
  onShopCollectionClick,
  onCustomizeClick,
  onQuickAddFlagship,
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const [localFF, setLocalFF] = useState<SpeakerFormFactor>(formFactor);

  useEffect(() => {
    setLocalFF(formFactor);
  }, [formFactor]);

  const handleSelectFF = (ff: SpeakerFormFactor, finish: MaterialFinish) => {
    setLocalFF(ff);
    onChangeFormFactor(ff, finish);
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.from('.hero-eyebrow', { y: 14, opacity: 0, duration: 0.65 })
          .from(
            '.hero-line',
            { yPercent: 108, opacity: 0, duration: 0.85, stagger: 0.1 },
            '-=0.4'
          )
          .from('.hero-copy', { y: 16, opacity: 0, duration: 0.65 }, '-=0.45')
          .from('.hero-switcher', { y: 16, opacity: 0, duration: 0.6 }, '-=0.4')
          .from(
            '.hero-rule',
            { scaleX: 0, transformOrigin: 'left center', duration: 0.75 },
            '-=0.35'
          )
          .from('.hero-footer', { y: 12, opacity: 0, duration: 0.55 }, '-=0.45');
      });
    },
    { scope: heroRef }
  );

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-screen w-full flex flex-col justify-between pt-24 pb-10 px-6 md:px-12 pointer-events-none"
    >
      {/* Background Oversized Architectural Watermark for Layered Depth */}
      <div
        aria-hidden="true"
        className="hidden lg:block fixed top-24 right-8 pointer-events-none select-none z-0 opacity-[0.035] font-display font-bold text-[12rem] leading-none tracking-tighter text-[#f5f2eb]"
      >
        ALPHA
      </div>

      {/* Main Editorial Opening Block */}
      <div className="max-w-xl pointer-events-auto p-5 sm:p-6 rounded-2xl bg-[#0d0c0b]/80 sm:bg-[#0d0c0b]/60 backdrop-blur-md border border-[#f5f2eb]/10">
        <div className="hero-eyebrow flex flex-wrap items-center gap-3 mb-4">
          <span className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.22em] text-[#ff4d1c]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ff4d1c]" />
            ALPHA ACOUSTICS // 2026 FLAGSHIP SERIES
          </span>
          <span className="text-[10px] font-mono text-[#a39e93] tracking-[0.16em]">
            PORTABLE · WIRELESS · PARTY · CINEMA
          </span>
        </div>

        <h1
          style={{ fontSize: 'var(--text-hero)' }}
          className="font-display font-bold leading-[0.98] tracking-tight text-[#f5f2eb] mb-5"
        >
          <span className="block overflow-hidden">
            <span className="hero-line block">Forged in Metal.</span>
          </span>
          <span className="block overflow-hidden">
            <span className="hero-line block text-transparent bg-clip-text bg-gradient-to-r from-[#f5f2eb] via-[#ff8a4c] to-[#ff4d1c]">
              Built to Move Air.
            </span>
          </span>
        </h1>

        <p className="hero-copy text-sm sm:text-base text-[#b8b2a6] max-w-lg font-normal leading-relaxed mb-6">
          From IP67 waterproof expedition capsules to 800-watt architectural
          party towers and Dolby Atmos cinema bars. Experience pure,
          uncompressed acoustic authority crafted from solid anodized alloy.
        </p>

        {/* Live 3D Speaker Form-Factor Switcher Right in the Hero */}
        <div className="hero-switcher mb-6 p-3 rounded-xl bg-white/[0.03] border border-white/10">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-[#a39e93] mb-2">
            <span>PREVIEW 3D LINEUP IN VIEWPORT</span>
            <span className="text-[#ff8a4c]">INTERACTIVE WEBGL</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {HERO_MODELS.map((m) => {
              const isSelected = localFF === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => handleSelectFF(m.id, m.finish)}
                  aria-pressed={isSelected}
                  data-testid={`hero-model-${m.id}`}
                  className={`p-2.5 rounded-lg text-left border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#ff4d1c]/20 border-[#ff4d1c] text-[#f5f2eb]'
                      : 'bg-white/[0.02] border-white/10 text-[#a39e93] hover:text-white hover:border-white/25'
                  }`}
                >
                  <div className="font-display text-xs font-semibold text-[#f5f2eb] truncate">
                    {m.label}
                  </div>
                  <div className="text-[9px] font-mono text-[#a39e93] truncate mt-0.5">
                    {m.sub}
                  </div>
                  <div className="text-[10px] font-mono text-[#d4a359] font-semibold mt-1">
                    {m.price}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tactile Action Buttons */}
        <div className="hero-switcher flex flex-wrap items-center gap-3">
          <button
            onClick={onShopCollectionClick}
            data-testid="hero-shop-btn"
            className="px-5 py-3 rounded-xl bg-[#ff4d1c] hover:bg-[#ff6238] text-white font-mono text-xs font-semibold tracking-wider flex items-center gap-2 transition-all active:scale-95 cursor-pointer shadow-[0_12px_28px_-6px_rgba(255,77,28,0.5)]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>EXPLORE COLLECTION</span>
          </button>

          <button
            onClick={onQuickAddFlagship}
            data-testid="hero-quick-add"
            className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[#f5f2eb] font-mono text-xs font-semibold tracking-wider flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
          >
            <span>QUICK ADD MONOLITH · $599</span>
          </button>

          <button
            onClick={onCustomizeClick}
            className="px-4 py-3 rounded-xl bg-transparent hover:bg-white/5 border border-white/20 text-[#f5f2eb]/85 font-mono text-xs tracking-wider flex items-center gap-2 transition-all cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-[#d4a359]" />
            <span>3D STUDIO</span>
          </button>

          <button
            onClick={onToggleSound}
            className={`px-3.5 py-3 rounded-xl border font-mono text-xs tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              soundEnabled
                ? 'bg-[#ff4d1c]/20 border-[#ff4d1c] text-[#ff8a4c]'
                : 'bg-white/[0.03] border-white/10 text-[#a39e93] hover:text-white'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{soundEnabled ? 'MUTE BASS' : 'TEST BASS'}</span>
          </button>
        </div>
      </div>

      {/* Bottom Bar: 3D Orbit Prompt & Commercial Guarantees */}
      <div className="pointer-events-auto mt-6">
        <div className="hero-rule h-[1px] w-full bg-white/10 mb-4" />
        <div className="hero-footer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-3 py-2 sm:p-0 rounded-xl bg-black/50 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none">
          <button
            onClick={onCustomizeClick}
            className="group flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full border border-white/15 group-hover:border-[#ff4d1c] flex items-center justify-center transition-colors">
              <ArrowDown className="w-3.5 h-3.5 text-[#ff4d1c] group-hover:translate-y-0.5 transition-transform" />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#f5f2eb]">
                Scroll to Deconstruct Hardware
              </span>
              <span className="text-[10px] font-mono text-[#a39e93] flex items-center gap-1.5">
                <Move className="w-3 h-3" /> Drag 3D speaker to orbit · Click
                parts to isolate
              </span>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-5 text-[10px] font-mono text-[#a39e93] uppercase tracking-wider">
            <span className="flex items-center gap-1.5 text-[#f5f2eb]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#ff4d1c]" />
              2-YEAR WARRANTY
            </span>
            <span>30-DAY HOME TRIAL</span>
            <span className="text-[#d4a359]">FREE EXPRESS SHIPPING</span>
          </div>
        </div>
      </div>
    </section>
  );
};
