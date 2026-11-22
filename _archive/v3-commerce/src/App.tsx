import { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Navbar } from './components/sections/Navbar';
import { ChapterRail } from './components/sections/ChapterRail';
import { Hero } from './components/sections/Hero';
import { AnatomySection } from './components/sections/AnatomySection';
import { Configurator } from './components/sections/Configurator';
import { CollectionSection } from './components/sections/CollectionSection';
import { CampaignSection } from './components/sections/CampaignSection';
import { FooterCta } from './components/sections/FooterCta';
import { CommerceOverlays } from './components/sections/CommerceOverlays';
import { Scene } from './components/3d/Scene';
import { NoiseOverlay } from './components/ui/NoiseOverlay';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { useReducedMotion } from './hooks/useReducedMotion';
import { acousticEngine } from './utils/audioEngine';
import { ALPHA_PRODUCTS } from './data/productData';
import {
  MaterialFinish,
  AcousticGrilleMaterial,
  SpeakerFormFactor,
  HardwareSubsystem,
  ProductItem,
  CartItem,
  StoryState,
} from './types';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isReducedMotion = useReducedMotion();

  // 3D Product & Bespoke Studio State
  const [finish, setFinish] = useState<MaterialFinish>('carbon');
  const [grilleMaterial, setGrilleMaterial] =
    useState<AcousticGrilleMaterial>('anodized');
  const [formFactor, setFormFactor] = useState<SpeakerFormFactor>('monolith');
  const [activeSubsystem, setActiveSubsystem] =
    useState<HardwareSubsystem>('all');
  const [manualExplosion, setManualExplosion] = useState<number | null>(null);
  const [frequency, setFrequency] = useState<number>(2.4);

  // Audio & Stage Controls
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [isFallback2D, setIsFallback2D] = useState<boolean>(false);
  const [activeAct, setActiveAct] = useState<number>(0);

  // E-Commerce State: Cart, Wishlist, Compare, Detail Inspection
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [inspectedProduct, setInspectedProduct] = useState<ProductItem | null>(
    null
  );

  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState<boolean>(false);
  const [isCompareOpen, setIsCompareOpen] = useState<boolean>(false);

  // Mutable 60/120fps choreography state (zero React re-renders during scroll)
  const storyRef = useRef<StoryState>({
    scrollProgress: 0,
    explosionProgress: 0,
    wavefieldIntensity: 0.35,
    particleIntensity: 0.6,
    cameraPos: [0.15, 0.55, 5.4],
    cameraTarget: [0, 0, 0],
    modelRotationY: 0.3,
    modelOffsetX: 1.05,
    modelScale: 1,
    activeAct: 0,
  });

  // 1. Initialize Lenis Smooth Scroll synchronized with GSAP Ticker
  useSmoothScroll(!isFallback2D);

  useEffect(() => {
    return () => {
      acousticEngine.dispose();
    };
  }, []);

  // 2. GSAP ScrollTrigger 6-Chapter Flagship Choreography
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      const sectionIds = [
        '#hero',
        '#engineering',
        '#configurator',
        '#collection',
        '#campaign',
        '#support',
      ];

      sectionIds.forEach((sel, idx) => {
        ScrollTrigger.create({
          trigger: sel,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => setActiveAct(idx),
          onEnterBack: () => setActiveAct(idx),
        });
      });

      mm.add(
        {
          isDesktop:
            '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
          isMobile:
            '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const { isDesktop } = context.conditions as {
            isDesktop: boolean;
            isMobile: boolean;
          };

          storyRef.current.modelOffsetX = isDesktop ? 1.1 : 0;

          // Chapter 02: Acoustic Tear-Down (Bilateral Center Stage Exploded View)
          const engineeringTl = gsap.timeline({
            scrollTrigger: {
              trigger: '#engineering',
              start: 'top 80%',
              end: 'bottom 30%',
              scrub: 1.1,
            },
          });
          engineeringTl
            .to(storyRef.current, {
              explosionProgress: 1.0,
              wavefieldIntensity: 0.85,
              particleIntensity: 1.0,
              modelRotationY: 1.25,
              modelOffsetX: 0,
              modelScale: isDesktop ? 1.04 : 0.92,
              ease: 'none',
            })
            .to(
              storyRef.current.cameraPos,
              {
                0: 0,
                1: 0.45,
                2: isDesktop ? 5.2 : 6.1,
                ease: 'none',
              },
              0
            );

          // Chapter 03: Bespoke 3D Configurator Studio (Reassemble & Frame Left Stage)
          const configuratorTl = gsap.timeline({
            scrollTrigger: {
              trigger: '#configurator',
              start: 'top 78%',
              end: 'bottom 35%',
              scrub: 1.1,
            },
          });
          configuratorTl
            .to(storyRef.current, {
              explosionProgress: 0.0,
              wavefieldIntensity: 0.45,
              particleIntensity: 0.7,
              modelRotationY: 2.15,
              modelOffsetX: isDesktop ? -1.05 : 0,
              modelScale: isDesktop ? 1.08 : 0.95,
              ease: 'none',
            })
            .to(
              storyRef.current.cameraPos,
              {
                0: isDesktop ? -0.35 : 0,
                1: 0.5,
                2: isDesktop ? 5.1 : 6.0,
                ease: 'none',
              },
              0
            );

          // Chapter 04: The Collection (Subtle Ambient Backdrop)
          const collectionTl = gsap.timeline({
            scrollTrigger: {
              trigger: '#collection',
              start: 'top 80%',
              end: 'bottom 35%',
              scrub: 1.1,
            },
          });
          collectionTl
            .to(storyRef.current, {
              explosionProgress: 0.15,
              wavefieldIntensity: 0.25,
              particleIntensity: 0.4,
              modelRotationY: 3.1,
              modelOffsetX: isDesktop ? 1.35 : 0,
              modelScale: 0.88,
              ease: 'none',
            })
            .to(
              storyRef.current.cameraPos,
              {
                0: isDesktop ? 0.4 : 0,
                1: 0.7,
                2: 6.2,
                ease: 'none',
              },
              0
            );

          // Chapter 05: Sound in the Wild (Editorial Stories)
          const campaignTl = gsap.timeline({
            scrollTrigger: {
              trigger: '#campaign',
              start: 'top 80%',
              end: 'bottom 35%',
              scrub: 1.1,
            },
          });
          campaignTl
            .to(storyRef.current, {
              explosionProgress: 0.0,
              wavefieldIntensity: 0.4,
              particleIntensity: 0.65,
              modelRotationY: 3.85,
              modelOffsetX: isDesktop ? -1.25 : 0,
              modelScale: 0.92,
              ease: 'none',
            })
            .to(
              storyRef.current.cameraPos,
              {
                0: 0,
                1: 0.55,
                2: 5.9,
                ease: 'none',
              },
              0
            );

          // Chapter 06: Ownership & Care (Centered Closing Stage)
          const supportTl = gsap.timeline({
            scrollTrigger: {
              trigger: '#support',
              start: 'top 80%',
              end: 'bottom bottom',
              scrub: 1.1,
            },
          });
          supportTl
            .to(storyRef.current, {
              explosionProgress: 0.0,
              wavefieldIntensity: 0.3,
              particleIntensity: 0.5,
              modelRotationY: 4.5,
              modelOffsetX: 0,
              modelScale: 0.95,
              ease: 'none',
            })
            .to(
              storyRef.current.cameraPos,
              {
                0: 0,
                1: 0.4,
                2: 6.0,
                ease: 'none',
              },
              0
            );
        }
      );
    },
    { scope: containerRef }
  );

  const scrollToSection = (id: string) => {
    const target = id.startsWith('#') ? id : `#${id}`;
    const lenis = (
      window as unknown as {
        lenis?: { scrollTo: (t: string, o?: object) => void };
      }
    ).lenis;
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.1 });
    } else {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        acousticEngine.start();
      } else {
        acousticEngine.stop();
      }
      return next;
    });
  };

  const handleFrequencyChange = (newFreq: number) => {
    setFrequency(newFreq);
    acousticEngine.setFrequency(newFreq);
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

  const handleQuickAddFlagship = () => {
    const matchingProduct =
      ALPHA_PRODUCTS.find((p) => p.formFactor === formFactor) ||
      ALPHA_PRODUCTS[0];
    handleAddToCart(matchingProduct, finish);
    setIsCartOpen(true);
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

  const handleClearCart = () => {
    setCartItems([]);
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

  const handleInspectProduct = (product: ProductItem) => {
    setFormFactor(product.formFactor);
    setFinish(product.defaultFinish);
    setInspectedProduct(product);
  };

  const handleLoad3DStageFromCampaign = (
    targetFormFactor: SpeakerFormFactor,
    targetFinish: MaterialFinish
  ) => {
    setFormFactor(targetFormFactor);
    setFinish(targetFinish);
    scrollToSection('configurator');
  };

  const totalCartCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen w-full bg-[#0d0c0b] text-[#f5f2eb] overflow-x-hidden"
    >
      <NoiseOverlay />

      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        isFallback2D={isFallback2D}
        onToggleFallback={() => setIsFallback2D((prev) => !prev)}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        wishlistCount={wishlistIds.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        compareCount={compareIds.length}
        onOpenCompare={() => setIsCompareOpen(true)}
        activeSubsystem={activeSubsystem}
        onResetSubsystem={() => handleSelectSubsystem('all')}
        onNavigate={scrollToSection}
      />

      <ChapterRail activeAct={activeAct} onSelectChapter={scrollToSection} />

      {/* FIXED 3D WEBGL STAGE */}
      <div className="fixed inset-0 z-10 pointer-events-none flex items-center justify-center">
        <div className="w-full h-full pointer-events-auto">
          <Scene
            finish={finish}
            grilleMaterial={grilleMaterial}
            formFactor={formFactor}
            storyRef={storyRef}
            manualExplosion={manualExplosion}
            activeSubsystem={activeSubsystem}
            onSelectSubsystem={handleSelectSubsystem}
            frequency={frequency}
            soundEnabled={soundEnabled}
            isReducedMotion={isReducedMotion}
            forceFallback={isFallback2D}
          />
        </div>
      </div>

      {/* 6-CHAPTER 3D AUDIO E-COMMERCE EXPERIENCE */}
      <main className="relative z-20 flex flex-col pointer-events-none">
        {/* 01 / Flagship Hero & Quick 3D Architecture Switcher */}
        <Hero
          formFactor={formFactor}
          onChangeFormFactor={(ff, f) => {
            setFormFactor(ff);
            if (f) setFinish(f);
          }}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onShopCollectionClick={() => scrollToSection('collection')}
          onCustomizeClick={() => scrollToSection('configurator')}
          onQuickAddFlagship={handleQuickAddFlagship}
        />

        {/* 02 / Interactive 3D Exploded Engineering Tear-Down */}
        <AnatomySection
          activeSubsystem={activeSubsystem}
          onSelectSubsystem={handleSelectSubsystem}
          manualExplosion={manualExplosion}
          onChangeManualExplosion={setManualExplosion}
          frequency={frequency}
          onFrequencyChange={handleFrequencyChange}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />

        {/* 03 / Bespoke 3D Speaker Configurator Studio */}
        <Configurator
          currentFinish={finish}
          onSelectFinish={setFinish}
          grilleMaterial={grilleMaterial}
          onSelectGrilleMaterial={setGrilleMaterial}
          formFactor={formFactor}
          onSelectFormFactor={setFormFactor}
          onAddConfiguredToCart={(config) => {
            handleAddConfigItem(config);
          }}
        />

        {/* 04 / E-Commerce Product Collection & Filterable Catalog */}
        <CollectionSection
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
          onOpenCompareModal={() => setIsCompareOpen(true)}
          onAddToCart={handleAddToCart}
          onInspectProduct={handleInspectProduct}
        />

        {/* 05 / Editorial Campaign & Lifestyle Environments */}
        <CampaignSection
          onLoadScenePreset={handleLoad3DStageFromCampaign}
        />

        {/* 06 / Ownership, Warranty, Care & Acoustic Specialist Desk */}
        <FooterCta onOpenCart={() => setIsCartOpen(true)} />
      </main>

      {/* E-Commerce Slide-Over Drawers & Modals (Motion Animated) */}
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
        onClearCart={handleClearCart}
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
