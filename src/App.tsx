import { useState, useRef, useEffect, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { Navbar } from './components/sections/Navbar';
import { OwnershipSection } from './components/sections/OwnershipSection';
import { CommerceOverlays } from './components/sections/CommerceOverlays';
import { WorldCanvas } from './components/world/WorldCanvas';
import { DebugOverlay } from './components/world/DebugStats';
import { SilenceOverlay } from './components/overlays/SilenceOverlay';
import { MonolithOverlay } from './components/overlays/MonolithOverlay';
import { InsideOverlay } from './components/overlays/InsideOverlay';
import { FieldOverlay } from './components/overlays/FieldOverlay';
import { WorldsOverlay } from './components/overlays/WorldsOverlay';
import { ExhibitionOverlay } from './components/overlays/ExhibitionOverlay';
import { AtelierOverlay } from './components/overlays/AtelierOverlay';
import { ProductFocusPanel } from './components/overlays/ProductFocusPanel';
import { CollectionIndex } from './components/overlays/CollectionIndex';
import { Cursor } from './components/ui/Cursor';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { useReducedMotion } from './hooks/useReducedMotion';
import { acousticEngine } from './utils/audioEngine';
import { ALPHA_PRODUCTS } from './data/productData';
import { world } from './world/state';
import {
  STATIONS,
  StationId,
  stationAt,
  exhibitIndexAt,
  breakdownPhaseAt,
  progressForBreakdownPhase,
  worldPhaseAt,
  progressForWorldPhase,
  scrollYFor,
} from './world/journey';
import { getInitialQualityTier } from './world/quality';
import {
  MaterialFinish,
  AcousticGrilleMaterial,
  SpeakerFormFactor,
  HardwareSubsystem,
  ProductCategory,
  ProductItem,
  CartItem,
} from './types';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const isReducedMotion = useReducedMotion();

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [hasWebGLError, setHasWebGLError] = useState<boolean>(false);
  const [isFallback2D, setIsFallback2D] = useState<boolean>(false);

  const isDebug =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('debug') === '1';

  const mode: 'immersive' | 'flow' =
    isFallback2D || hasWebGLError ? 'flow' : 'immersive';

  // World & Station State
  const [station, setStation] = useState<StationId>('silence');
  const [currentExhibit, setCurrentExhibit] = useState<number>(0);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [focusedProductId, setFocusedProductId] = useState<string | null>(null);
  const [focusFinish, setFocusFinish] = useState<MaterialFinish>('carbon');
  const [isIndexOpen, setIsIndexOpen] = useState<boolean>(false);

  // Atelier & Inside Hardware State
  const [finish, setFinish] = useState<MaterialFinish>('carbon');
  const [grilleMaterial, setGrilleMaterial] =
    useState<AcousticGrilleMaterial>('anodized');
  const [formFactor, setFormFactor] = useState<SpeakerFormFactor>('monolith');
  const [activeSubsystem, setActiveSubsystem] =
    useState<HardwareSubsystem>('all');
  const [breakdownPhase, setBreakdownPhase] = useState<number>(0);
  const [worldPhase, setWorldPhase] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [soundVolume, setSoundVolume] = useState<number>(() =>
    acousticEngine.getVolume()
  );

  // E-Commerce State
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [inspectedProduct, setInspectedProduct] = useState<ProductItem | null>(
    null
  );
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState<boolean>(false);
  const [isCompareOpen, setIsCompareOpen] = useState<boolean>(false);

  // Sync environment flags into mutable world singleton
  useEffect(() => {
    world.reduced = isReducedMotion;
  }, [isReducedMotion]);

  useEffect(() => {
    world.isMobile = isMobile;
    world.quality = getInitialQualityTier(isMobile);
  }, [isMobile]);

  useEffect(() => {
    const onResize = () => {
      setIsMobile(window.innerWidth < 768);
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // WebGL Support Detection
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setHasWebGLError(true);
      }
    } catch {
      setHasWebGLError(true);
    }
    return () => {
      acousticEngine.dispose();
    };
  }, []);

  useSmoothScroll(mode === 'immersive');

  const focusedProduct = focusedProductId
    ? ALPHA_PRODUCTS.find((p) => p.id === focusedProductId) ?? null
    : null;
  const focusedIndex = focusedProduct
    ? ALPHA_PRODUCTS.findIndex((p) => p.id === focusedProduct.id)
    : -1;

  const openFocusAtIndex = useCallback((index: number) => {
    const prod = ALPHA_PRODUCTS[index];
    if (!prod) return;
    setFocusedProductId(prod.id);
    setFocusFinish(prod.defaultFinish);
    world.focus.active = true;
    world.focus.index = index;
  }, []);

  const closeFocus = useCallback(() => {
    setFocusedProductId(null);
    world.focus.active = false;
    world.focus.index = -1;
  }, []);

  const cycleFocus = useCallback(
    (delta: number) => {
      if (focusedIndex < 0) return;
      const next =
        (focusedIndex + delta + ALPHA_PRODUCTS.length) % ALPHA_PRODUCTS.length;
      openFocusAtIndex(next);
    },
    [focusedIndex, openFocusAtIndex]
  );

  const stationRef = useRef<StationId>('silence');
  const exhibitRef = useRef<number>(0);
  const phaseRef = useRef<number>(0);
  const worldPhaseRef = useRef<number>(0);

  const syncStateFromProgress = useCallback((p: number) => {
    world.progress = p;
    document.documentElement.style.setProperty('--journey', String(p));

    const nextStation = stationAt(p);
    if (nextStation !== stationRef.current) {
      if (stationRef.current === 'inside') {
        setActiveSubsystem('all');
      }
      stationRef.current = nextStation;
      world.station = nextStation;
      setStation(nextStation);
      if (nextStation !== 'exhibition' && world.focus.active) {
        setFocusedProductId(null);
        world.focus.active = false;
        world.focus.index = -1;
      }
    }

    if (nextStation === 'inside') {
      const nextPhase = breakdownPhaseAt(p);
      if (nextPhase !== phaseRef.current) {
        phaseRef.current = nextPhase;
        setBreakdownPhase(nextPhase);
      }
    }

    if (nextStation === 'worlds') {
      const nextWorld = worldPhaseAt(p);
      if (nextWorld !== worldPhaseRef.current) {
        worldPhaseRef.current = nextWorld;
        setWorldPhase(nextWorld);
      }
    }

    if (nextStation === 'exhibition') {
      const nextEx = exhibitIndexAt(p);
      if (nextEx !== exhibitRef.current) {
        exhibitRef.current = nextEx;
        setCurrentExhibit(nextEx);
      }
    }
  }, []);

  const goToProgress = useCallback(
    (p: number, immediate = false) => {
      if (mode === 'flow') {
        const stId = stationAt(p);
        const anchor = document.querySelector(`[data-overlay="${stId}"]`);
        anchor?.scrollIntoView({ behavior: immediate ? 'instant' : 'smooth' });
        return;
      }

      const targetY = scrollYFor(p);
      if (immediate || isReducedMotion) {
        if (window.lenis) {
          window.lenis.scrollTo(targetY, { immediate: true });
        }
        window.scrollTo(0, targetY);
        syncStateFromProgress(p);
        tlRef.current?.progress(p);
        ScrollTrigger.update();
      } else if (window.lenis) {
        window.lenis.scrollTo(targetY, { duration: 1.2 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [mode, isReducedMotion, syncStateFromProgress]
  );

  const goToStation = useCallback(
    (id: StationId, opts?: { immediate?: boolean }) => {
      closeFocus();
      const st = STATIONS.find((s) => s.id === id);
      if (!st) return;
      goToProgress(st.rest, opts?.immediate ?? false);
    },
    [closeFocus, goToProgress]
  );

  // Expose window.__alpha debug & test API
  useEffect(() => {
    window.__alpha = {
      goTo: (id: string, opts?: { immediate?: boolean }) => {
        goToStation(id as StationId, opts);
      },
      focusProduct: (id: string) => {
        const idx = ALPHA_PRODUCTS.findIndex((p) => p.id === id);
        if (idx >= 0) {
          openFocusAtIndex(idx);
        }
      },
    };
    return () => {
      delete window.__alpha;
    };
  }, [goToStation, openFocusAtIndex]);

  // Single ScrollTrigger Journey Timeline (owns all overlay reveals & progress)
  useGSAP(
    () => {
      if (mode !== 'immersive') return;

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'none' },
      });
      tlRef.current = tl;

      const splits: SplitText[] = [];

      const WINDOWS: Record<StationId, { fadeIn: number; fadeOut: number }> = {
        silence: { fadeIn: 0, fadeOut: 0.085 },
        monolith: { fadeIn: 0.175, fadeOut: 0.244 },
        inside: { fadeIn: 0.258, fadeOut: 0.398 },
        field: { fadeIn: 0.462, fadeOut: 0.518 },
        worlds: { fadeIn: 0.534, fadeOut: 0.742 },
        exhibition: { fadeIn: 0.756, fadeOut: 0.892 },
        atelier: { fadeIn: 0.906, fadeOut: 0.978 },
      };

      STATIONS.forEach((st) => {
        const el = document.querySelector(
          `[data-overlay="${st.id}"]`
        ) as HTMLElement | null;
        if (!el) return;

        const { fadeIn, fadeOut } = WINDOWS[st.id];

        if (st.id === 'silence') {
          gsap.set(el, { autoAlpha: 1 });
          tl.to(el, { autoAlpha: 0, duration: 0.012 }, fadeOut);
        } else {
          gsap.set(el, { autoAlpha: 0 });
          tl.fromTo(
            el,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.012 },
            fadeIn
          );

          if (!isReducedMotion) {
            const splitTargets = el.querySelectorAll('[data-split]');
            splitTargets.forEach((target) => {
              const split = SplitText.create(target, {
                type: 'lines',
                mask: 'lines',
              });
              splits.push(split);
              tl.from(
                split.lines,
                {
                  yPercent: 110,
                  duration: 0.02,
                  stagger: 0.003,
                  ease: 'power3.out',
                },
                fadeIn
              );
            });
          }

          tl.to(el, { autoAlpha: 0, duration: 0.012 }, fadeOut);
        }
      });

      // Ensure timeline spans full 0..1 duration
      tl.set({}, {}, 1);

      const trigger = ScrollTrigger.create({
        trigger: '#journey',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        animation: tl,
        onUpdate: (self) => {
          syncStateFromProgress(self.progress);
        },
      });

      return () => {
        trigger.kill();
        tl.kill();
        splits.forEach((s) => s.revert());
      };
    },
    { scope: containerRef, dependencies: [mode, isMobile, isReducedMotion], revertOnUpdate: true }
  );

  // Refresh ScrollTrigger when switching mode
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [mode]);

  const pendingModeStationRef = useRef<StationId | null>(null);

  const handleToggleFallback = useCallback(() => {
    pendingModeStationRef.current = stationRef.current;
    setIsFallback2D((prev) => !prev);
  }, []);

  useEffect(() => {
    const stId = pendingModeStationRef.current;
    if (!stId) return;
    pendingModeStationRef.current = null;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (isFallback2D) {
          const anchor = document.querySelector(`[data-overlay="${stId}"]`);
          anchor?.scrollIntoView({ behavior: 'instant' });
        } else {
          ScrollTrigger.refresh();
          const st = STATIONS.find((s) => s.id === stId);
          const rest = st?.rest ?? 0;
          const targetY = scrollYFor(rest);
          window.lenis?.scrollTo(targetY, { immediate: true });
          window.scrollTo(0, targetY);
          syncStateFromProgress(rest);
          tlRef.current?.progress(rest);
          ScrollTrigger.update();
        }
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [isFallback2D, syncStateFromProgress]);

  const handleChangeVolume = (val: number) => {
    setSoundVolume(val);
    acousticEngine.setVolume(val);
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      world.audio.enabled = next;
      if (next) {
        acousticEngine.start(world.frequency);
      } else {
        acousticEngine.stop();
      }
      return next;
    });
  };

  const handleSelectSubsystem = (sub: HardwareSubsystem) => {
    setActiveSubsystem(sub);
    acousticEngine.playClick(sub === 'all' ? 520 : 820);
  };

  // E-Commerce Handlers
  const handleAddConfigItem = (config: {
    productId: string;
    name: string;
    price: number;
    finish: MaterialFinish;
    grilleMaterial: AcousticGrilleMaterial;
    categoryLabel: string;
    formFactor: SpeakerFormFactor;
  }) => {
    const cartItemId = `${config.productId}__${config.finish}__${config.grilleMaterial}`;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          productId: config.productId,
          name: config.name,
          price: config.price,
          quantity: 1,
          finish: config.finish,
          grilleMaterial: config.grilleMaterial,
          categoryLabel: config.categoryLabel,
          formFactor: config.formFactor,
        },
      ];
    });
  };

  const handleAddToCart = (
    product: ProductItem,
    customFinish?: MaterialFinish
  ) => {
    handleAddConfigItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      finish: customFinish || product.defaultFinish,
      grilleMaterial,
      categoryLabel: product.categoryLabel,
      formFactor: product.formFactor,
    });
  };

  const handleUpdateQuantity = (cartItemId: string, delta: number) => {
    acousticEngine.playClick(delta > 0 ? 640 : 480);
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    acousticEngine.playClick(420);
    setCartItems((prev) =>
      prev.filter((item) => item.cartItemId !== cartItemId)
    );
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), productId];
      }
      return [...prev, productId];
    });
  };

  const handleLocateInWorld = (index: number) => {
    setIsIndexOpen(false);
    const dwellP = 0.77 + (index / 7) * 0.13;
    if (window.lenis && mode === 'immersive') {
      const targetY = scrollYFor(dwellP);
      let focused = false;
      const triggerFocus = () => {
        if (focused) return;
        focused = true;
        openFocusAtIndex(index);
      };
      window.lenis.scrollTo(targetY, {
        duration: 1.2,
        onComplete: triggerFocus,
      });
      window.setTimeout(triggerFocus, 1700);
    } else {
      goToProgress(dwellP, true);
      openFocusAtIndex(index);
    }
  };

  const totalCartCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen w-full bg-[#0b0e13] text-[#f1ece2] overflow-x-hidden"
    >
      <div className="fixed inset-0 z-15 world-vignette pointer-events-none" />
      <Cursor />
      {isDebug && <DebugOverlay />}

      <Navbar
        station={station}
        soundEnabled={soundEnabled}
        soundVolume={soundVolume}
        onChangeVolume={handleChangeVolume}
        onToggleSound={handleToggleSound}
        isFallback2D={isFallback2D}
        onToggleFallback={handleToggleFallback}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        wishlistCount={wishlistIds.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        compareCount={compareIds.length}
        onOpenCompare={() => setIsCompareOpen(true)}
        activeSubsystem={activeSubsystem}
        onResetSubsystem={() => handleSelectSubsystem('all')}
        onNavigateStation={(id) => goToStation(id)}
      />

      {/* 3D Resonance World Canvas */}
      {mode === 'immersive' && (
        <WorldCanvas
          finish={finish}
          grilleMaterial={grilleMaterial}
          formFactor={formFactor}
          activeSubsystem={activeSubsystem}
          onSelectSubsystem={handleSelectSubsystem}
          activeCategory={activeCategory}
          currentExhibit={currentExhibit}
          focusedIndex={focusedIndex}
          focusFinish={focusFinish}
          onFocusProduct={openFocusAtIndex}
          onSelectFinish={setFinish}
          isFocusActive={focusedProduct !== null}
          soundEnabled={soundEnabled}
          frequency={world.frequency}
          isDebug={isDebug}
          paused={
            isIndexOpen ||
            isCartOpen ||
            isWishlistOpen ||
            isCompareOpen ||
            inspectedProduct !== null
          }
        />
      )}

      {/* Overlay Layer (Fixed in immersive mode, stacked in flow mode) */}
      <div
        className={
          mode === 'immersive'
            ? 'fixed inset-0 z-20 pointer-events-none'
            : 'relative z-20 flex flex-col'
        }
      >
        <SilenceOverlay
          mode={mode}
          onOpenIndex={() => setIsIndexOpen(true)}
        />
        <MonolithOverlay
          mode={mode}
          onAddMonolith={() => {
            handleAddToCart(ALPHA_PRODUCTS[0], 'titanium');
            setIsCartOpen(true);
          }}
          onGoToStation={(id) => goToStation(id)}
        />
        <InsideOverlay
          mode={mode}
          finish={finish}
          activeSubsystem={activeSubsystem}
          scrollPhase={breakdownPhase}
          onSelectSubsystem={handleSelectSubsystem}
          onGoToPhase={(idx) => goToProgress(progressForBreakdownPhase(idx))}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />
        <FieldOverlay mode={mode} soundEnabled={soundEnabled} />
        <WorldsOverlay
          mode={mode}
          worldPhase={worldPhase}
          onGoToWorld={(idx) => goToProgress(progressForWorldPhase(idx))}
          onAddToCart={(p) => {
            handleAddToCart(p);
            setIsCartOpen(true);
          }}
          onInspectProduct={(p) => setInspectedProduct(p)}
        />
        <ExhibitionOverlay
          mode={mode}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          currentExhibit={currentExhibit}
          onGoToExhibit={(idx) => goToProgress(0.77 + (idx / 7) * 0.13)}
          onFocusCurrent={() => openFocusAtIndex(currentExhibit)}
          onOpenIndex={() => setIsIndexOpen(true)}
          onAddToCart={(p) => {
            handleAddToCart(p);
            setIsCartOpen(true);
          }}
          onInspectProduct={(p) => setInspectedProduct(p)}
        />
        <AtelierOverlay
          mode={mode}
          formFactor={formFactor}
          onSelectFormFactor={setFormFactor}
          currentFinish={finish}
          onSelectFinish={setFinish}
          grilleMaterial={grilleMaterial}
          onSelectGrilleMaterial={setGrilleMaterial}
          onAddConfiguredToCart={(cfg) => {
            handleAddConfigItem(cfg);
            setIsCartOpen(true);
          }}
        />
      </div>

      {/* Scroll Journey Spacer (Immersive Mode) */}
      {mode === 'immersive' && (
        <div
          id="journey"
          className="relative w-full pointer-events-none"
          style={{ height: isMobile ? '1520vh' : '1775vh' }}
        >
          {STATIONS.map((st) => (
            <div
              key={st.id}
              data-station-anchor={st.id}
              style={{
                position: 'absolute',
                top: `${st.start * 100}%`,
                height: `${(st.end - st.start) * 100}%`,
                width: '100%',
              }}
            />
          ))}
        </div>
      )}

      {/* Ownership & Care Closing Section */}
      <OwnershipSection onOpenCart={() => setIsCartOpen(true)} />

      {/* Product Focus Panel (3D Exhibition Inspection) */}
      <ProductFocusPanel
        product={focusedProduct}
        focusFinish={focusFinish}
        onChangeFinish={setFocusFinish}
        isWishlisted={
          focusedProduct ? wishlistIds.includes(focusedProduct.id) : false
        }
        isCompared={
          focusedProduct ? compareIds.includes(focusedProduct.id) : false
        }
        onToggleWishlist={handleToggleWishlist}
        onToggleCompare={handleToggleCompare}
        onAddToCart={(p, f) => {
          handleAddToCart(p, f);
          setIsCartOpen(true);
        }}
        onOpenFullSpecs={(p) => setInspectedProduct(p)}
        onConfigureInAtelier={(p, f) => {
          setFormFactor(p.formFactor);
          setFinish(f);
          closeFocus();
          goToStation('atelier');
        }}
        onCycleProduct={cycleFocus}
        onClose={closeFocus}
      />

      {/* Collection Index Drawer */}
      <CollectionIndex
        isOpen={isIndexOpen}
        onClose={() => setIsIndexOpen(false)}
        wishlistIds={wishlistIds}
        onToggleWishlist={handleToggleWishlist}
        compareIds={compareIds}
        onToggleCompare={handleToggleCompare}
        onOpenCompareModal={() => {
          setIsIndexOpen(false);
          setIsCompareOpen(true);
        }}
        onAddToCart={(p) => {
          handleAddToCart(p);
          setIsCartOpen(true);
        }}
        onInspectProduct={(p) => {
          setIsIndexOpen(false);
          setInspectedProduct(p);
        }}
        onLocateInWorld={handleLocateInWorld}
      />

      {/* E-Commerce Slide-Over Drawers & Modals */}
      <CommerceOverlays
        inspectedProduct={inspectedProduct}
        onCloseInspect={() => setInspectedProduct(null)}
        onSync3DStage={(product, selectedFinish) => {
          setFormFactor(product.formFactor);
          setFinish(selectedFinish);
        }}
        onAddToCart={(product, selectedFinish) => {
          handleAddToCart(product, selectedFinish);
        }}
        cartItems={cartItems}
        isCartOpen={isCartOpen}
        onCloseCart={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveCartItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
        wishlistIds={wishlistIds}
        isWishlistOpen={isWishlistOpen}
        onCloseWishlist={() => setIsWishlistOpen(false)}
        onToggleWishlist={handleToggleWishlist}
        compareIds={compareIds}
        isCompareOpen={isCompareOpen}
        onCloseCompare={() => setIsCompareOpen(false)}
        onToggleCompare={handleToggleCompare}
      />
    </div>
  );
}
