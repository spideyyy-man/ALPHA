import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SpeakerFormFactor, MaterialFinish } from '../../types';
import { ArrowUpRight, Droplets, Flame, Home } from 'lucide-react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface CampaignSectionProps {
  onLoadScenePreset: (
    ff: SpeakerFormFactor,
    finish: MaterialFinish
  ) => void;
}

const CAMPAIGN_STORIES = [
  {
    id: 'outdoor',
    eyebrow: 'EXPEDITION SERIES // IP67 SUBMERSIBLE',
    title: 'Sound That Braved the Fjord.',
    description:
      'Sealed in bead-blasted Field Olive aluminum, Nomad Pro shrugs off torrential rain, volcanic dust, and immersion up to 1 meter—delivering 80 watts of open-air bass for 24 hours straight.',
    image: '/images/lifestyle-outdoor.jpg',
    cta: 'PREVIEW NOMAD PRO IN 3D',
    formFactor: 'portable' as SpeakerFormFactor,
    finish: 'olive' as MaterialFinish,
    icon: <Droplets className="w-4 h-4 text-[#ff8a4c]" />,
    stat: 'IP67 + 24H BATTERY',
  },
  {
    id: 'party',
    eyebrow: 'WAREHOUSE EDITION // 118 dB SPL',
    title: 'Turn Concrete Into a Club.',
    description:
      'Titan 800 pairs dual 8-inch long-throw neodymium woofers with beat-synchronized Signal Vermilion stadium light rings and zero-latency XLR/DJ inputs.',
    image: '/images/lifestyle-party.jpg',
    cta: 'PREVIEW TITAN 800 IN 3D',
    formFactor: 'party' as SpeakerFormFactor,
    finish: 'vermilion' as MaterialFinish,
    icon: <Flame className="w-4 h-4 text-[#ff4d1c]" />,
    stat: '800W PEAK OUTPUT',
  },
  {
    id: 'home',
    eyebrow: 'ARCHITECTURAL CINEMA // 7.1.2 ATMOS',
    title: 'Private Screening Authority.',
    description:
      'Eleven phase-aligned drivers—including upward-firing titanium height domes—project an uncompressed 3D cinema hemisphere without cluttering your living space.',
    image: '/images/lifestyle-home.jpg',
    cta: 'PREVIEW ARC BAR IN 3D',
    formFactor: 'soundbar' as SpeakerFormFactor,
    finish: 'titanium' as MaterialFinish,
    icon: <Home className="w-4 h-4 text-[#d4a359]" />,
    stat: '11-DRIVER ATMOS ARRAY',
  },
];

export const CampaignSection: React.FC<CampaignSectionProps> = ({
  onLoadScenePreset,
}) => {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('.campaign-card').forEach((card) => {
          gsap.from(card, {
            y: 36,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 85%',
            },
          });
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="campaign"
      ref={sectionRef}
      className="relative w-full px-6 md:px-12 py-28 bg-[#0d0c0b]/90 border-t border-white/10 pointer-events-auto z-20"
    >
      <div className="max-w-7xl mx-auto space-y-14">
        {/* Top Editorial Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#ff4d1c]">
              05 // BRAND CAMPAIGN — ACOUSTIC ARCHITECTURE
            </span>
            <h2
              style={{ fontSize: 'var(--text-3xl)' }}
              className="font-display font-bold tracking-tight text-[#f5f2eb] leading-[1.04]"
            >
              Designed to Be Seen. <br />
              Built to Be Felt.
            </h2>
            <p className="text-sm sm:text-base text-[#b8b2a6] leading-relaxed">
              We rejected disposable plastic boxes. Every ALPHA system is milled,
              anodized, and acoustically voiced to outlast trends and anchor the
              spaces where you live, travel, and celebrate.
            </p>
          </div>

          <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-white/10 group h-72 sm:h-96">
            <img
              src="/images/campaign-hero.jpg"
              alt="ALPHA Monolith 01 in Brutalist Concrete Listening Loft"
              loading="lazy"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d0c0b] via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#ff8a4c]">
                  LOFT SESSION // MONOLITH 01
                </span>
                <div className="font-display text-xl font-bold text-[#f5f2eb]">
                  Unibody Basalt & Signal Vermilion Horizon
                </div>
              </div>
              <button
                onClick={() => onLoadScenePreset('monolith', 'carbon')}
                className="px-3.5 py-2 rounded-xl bg-[#ff4d1c] hover:bg-[#ff6238] text-white text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>LOAD IN 3D STAGE</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 3 Asymmetric Lifestyle Chapters */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {CAMPAIGN_STORIES.map((story) => (
            <div
              key={story.id}
              className="campaign-card studio-card rounded-2xl overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={story.image}
                    alt={story.title}
                    loading="lazy"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#12100e] via-transparent to-black/25" />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/70 backdrop-blur-md border border-white/10 text-[10px] font-mono text-[#f5f2eb] flex items-center gap-1.5">
                    {story.icon}
                    <span>{story.stat}</span>
                  </div>
                </div>

                <div className="p-6 space-y-2.5">
                  <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#d4a359]">
                    {story.eyebrow}
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#f5f2eb]">
                    {story.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#b8b2a6] leading-relaxed">
                    {story.description}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-3">
                <button
                  onClick={() =>
                    onLoadScenePreset(story.formFactor, story.finish)
                  }
                  className="w-full py-2.5 px-4 rounded-xl bg-white/[0.05] hover:bg-[#ff4d1c] text-[#f5f2eb] hover:text-white border border-white/10 text-xs font-mono font-semibold flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>{story.cta}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
