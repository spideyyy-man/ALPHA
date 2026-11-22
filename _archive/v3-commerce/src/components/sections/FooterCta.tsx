import React, { useState } from 'react';
import { ShieldCheck, Truck, RotateCcw, Radio, ArrowUpRight, CheckCircle2, HelpCircle, ChevronDown } from 'lucide-react';
import { acousticEngine } from '../../utils/audioEngine';

interface FooterCtaProps {
  onOpenCart: () => void;
  onSelectCategory?: (category: string) => void;
}

const SUPPORT_PILLARS = [
  {
    id: 'warranty',
    icon: ShieldCheck,
    tag: '01 / 3-YEAR HARDWARE COVERAGE',
    title: 'Modular Right-to-Repair Warranty',
    summary: 'Every ALPHA speaker is built with user-replaceable battery packs, driver modules, and magnetic grilles—backed by 3 years of comprehensive acoustic and electrical warranty.',
    details: [
      'Direct replacement modules shipped within 48 hours.',
      'Torx T8 anodized aluminum chassis fasteners—zero glued enclosures.',
      'IP67 weather-seal gasket replacement kits included with Nomad & Pulse lines.',
    ],
  },
  {
    id: 'trial',
    icon: RotateCcw,
    tag: '02 / 30-DAY IN-ROOM AUDITION',
    title: '30-Day Home & Outdoor Trial',
    summary: 'Speakers must be heard in your actual environment. Test any ALPHA system at home, in your studio, or outdoors for 30 days with complimentary return pickup.',
    details: [
      'Full refund within 30 days of delivery—no restocking fees.',
      'Pre-paid courier collection across 40+ countries & all major Indian pin codes.',
      'Dedicated acoustic placement consultation via video call.',
    ],
  },
  {
    id: 'shipping',
    icon: Truck,
    tag: '03 / INSURED EXPRESS DISPATCH',
    title: 'Climate-Sealed Global Shipping',
    summary: 'All orders ship in custom-molded recycled pulp flight cases with shock-absorbing internal cradles and moisture barrier seals.',
    details: [
      'Free express insured delivery on all speaker orders above $100.',
      'Same-day dispatch for standard finishes; 48-hour build for Bespoke Studio configurations.',
      'Real-time telemetry & shock-indicator seal verification on arrival.',
    ],
  },
  {
    id: 'pairing',
    icon: Radio,
    tag: '04 / ALPHA-LINK™ MESH PROTOCOL',
    title: 'Multi-Speaker Party & Cinema Sync',
    summary: 'Link up to 64 ALPHA speakers with sub-millisecond phase alignment using our proprietary 5.8 GHz + Auracast™ mesh architecture.',
    details: [
      'True L/R stereo pairing between any two identical ALPHA models.',
      'Zero-latency wireless bond between Arc Atmos Soundbar and Terra Sub.',
      'Over-the-air DSP firmware updates via USB-C or ALPHA Acoustic App.',
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: 'Can I pair an ALPHA portable speaker with a home or party speaker?',
    a: 'Yes. All current-generation ALPHA speakers support ALPHA-Link™ Auracast mesh mode, allowing Nomad Pro, Pulse Go, Titan 800, and Monolith 01 units to play synchronized multi-room or outdoor audio together.',
  },
  {
    q: 'Are Nomad Pro and Pulse Go safe for saltwater and poolside use?',
    a: 'Both models carry full IP67 certification—sealed against dust ingress and submersible up to 1 meter for 30 minutes. After saltwater exposure, simply rinse the anodized aluminum frame with fresh water.',
  },
  {
    q: 'How does the Bespoke 3D Configurator affect delivery times?',
    a: 'Custom colorway and grille combinations are assembled to order from pre-anodized modular shells in our acoustic lab and ship within 2 business days.',
  },
  {
    q: 'Is the checkout on this flagship experience processing real payments?',
    a: 'No. This interactive 3D flagship store runs in Demo Commerce Mode so you can explore the full 3D configurator, comparison matrix, and cart flow without any financial charge.',
  },
];

export const FooterCta: React.FC<FooterCtaProps> = ({ onOpenCart }) => {
  const [activePillar, setActivePillar] = useState<string>('warranty');
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Acoustic Consultation & Sizing');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    acousticEngine.playClick(640);
    setSubmitted(true);
  };

  return (
    <footer
      id="support"
      aria-label="Ownership, Warranty and Customer Support"
      className="relative z-10 min-h-screen w-full flex flex-col justify-between px-6 md:px-16 lg:px-24 pt-28 pb-12 pointer-events-none"
    >
      <div className="max-w-7xl mx-auto w-full my-auto">
        <div className="studio-panel p-8 md:p-12 rounded-3xl pointer-events-auto border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="w-2 h-2 rounded-full bg-aura-accent" />
                <span className="font-mono text-xs uppercase tracking-[0.25em] text-aura-accent">
                  06 / Ownership, Warranty & Care
                </span>
              </div>
              <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-aura-text">
                Engineered for Decades.{' '}
                <span className="text-aura-muted font-normal">Backed for Life.</span>
              </h2>
            </div>
            <p className="text-sm text-aura-muted max-w-md leading-relaxed">
              We build hardware meant to outlast disposable electronics—supported by modular spare parts, a 30-day home trial, and direct acoustic engineering support.
            </p>
          </div>

          {/* 4 Support Pillars Interactive Tabs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-10 border-b border-white/10">
            <div className="lg:col-span-5 flex flex-col gap-2.5">
              {SUPPORT_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                const isActive = activePillar === pillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    data-testid={`support-pillar-${pillar.id}`}
                    aria-pressed={isActive}
                    onClick={() => {
                      setActivePillar(pillar.id);
                      acousticEngine.playClick(500);
                    }}
                    className={`text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                      isActive
                        ? 'bg-aura-accent/15 border-aura-accent/50 text-aura-text shadow-[0_0_25px_rgba(255,77,28,0.12)]'
                        : 'bg-white/[0.02] border-white/10 text-aura-muted hover:text-aura-text hover:border-white/25'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isActive ? 'bg-aura-accent text-black' : 'bg-white/5 text-aura-muted'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-aura-accent block">
                        {pillar.tag}
                      </span>
                      <span className="font-display text-base font-semibold text-aura-text block mt-0.5">
                        {pillar.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              {SUPPORT_PILLARS.filter((p) => p.id === activePillar).map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.id}
                    data-testid="support-pillar-detail"
                    className="h-full rounded-2xl bg-white/[0.03] border border-white/10 p-6 md:p-8 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-4">
                        <span className="font-mono text-xs uppercase tracking-widest text-aura-gold">
                          {pillar.tag}
                        </span>
                        <Icon className="w-5 h-5 text-aura-accent" />
                      </div>
                      <h3 className="font-display text-2xl md:text-3xl font-bold text-aura-text mb-3">
                        {pillar.title}
                      </h3>
                      <p className="text-sm md:text-base text-aura-muted leading-relaxed mb-6">
                        {pillar.summary}
                      </p>
                      <ul className="space-y-3">
                        {pillar.details.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-3 text-sm text-aura-text">
                            <CheckCircle2 className="w-4 h-4 text-aura-accent shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                      <span className="font-mono text-[11px] text-aura-muted uppercase tracking-widest">
                        DIRECT ACOUSTIC DESK • MON–SAT 09:00–21:00 IST
                      </span>
                      <button
                        type="button"
                        onClick={onOpenCart}
                        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-aura-accent hover:text-aura-text transition-colors"
                      >
                        REVIEW YOUR BAG <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* FAQ + Direct Support Dispatch Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10">
            {/* Interactive FAQ Accordion */}
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2 mb-4">
                <HelpCircle className="w-4 h-4 text-aura-gold" />
                <span className="font-mono text-xs uppercase tracking-widest text-aura-gold">
                  Frequently Asked Questions
                </span>
              </div>
              <div className="space-y-3">
                {FAQ_ITEMS.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden"
                    >
                      <button
                        type="button"
                        data-testid={`faq-toggle-${idx}`}
                        aria-expanded={isOpen}
                        onClick={() => {
                          setOpenFaqIndex(isOpen ? -1 : idx);
                          acousticEngine.playClick(460);
                        }}
                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-white/[0.03] transition-colors"
                      >
                        <span className="font-display text-sm md:text-base font-medium text-aura-text">
                          {faq.q}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-aura-muted shrink-0 transition-transform ${
                            isOpen ? 'rotate-180 text-aura-accent' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-xs md:text-sm text-aura-muted leading-relaxed border-t border-white/5 pt-3">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Acoustic Specialist Dispatch / Newsletter Form */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6">
                <span className="font-mono text-[10px] uppercase tracking-widest text-aura-accent block mb-1">
                  STUDIO DISPATCH & SPECIALIST DESK
                </span>
                <h3 className="font-display text-xl font-bold text-aura-text mb-2">
                  Request Room Sizing or Firmware Alerts
                </h3>
                <p className="text-xs text-aura-muted leading-relaxed mb-5">
                  Subscribe to hardware drop dispatches or request a custom room acoustic placement guide from our audio engineers.
                </p>

                {submitted ? (
                  <div
                    data-testid="support-confirmation"
                    className="p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 space-y-2"
                  >
                    <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" /> DISPATCH REGISTERED
                    </div>
                    <p className="text-xs text-aura-text leading-relaxed">
                      Confirmed for <span className="font-mono">{email}</span> ({topic}). Our acoustic desk has logged your request in demo mode.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setEmail('');
                      }}
                      className="font-mono text-[11px] uppercase tracking-widest text-aura-accent underline pt-1 block"
                    >
                      Register another email
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div>
                      <label
                        htmlFor="support-topic"
                        className="block font-mono text-[10px] uppercase tracking-widest text-aura-muted mb-1.5"
                      >
                        Inquiry Topic
                      </label>
                      <select
                        id="support-topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-aura-text focus:outline-none focus:border-aura-accent"
                      >
                        <option value="Acoustic Consultation & Sizing">
                          Acoustic Consultation & Room Sizing
                        </option>
                        <option value="New Product Drops & Limited Editions">
                          New Product Drops & Limited Editions
                        </option>
                        <option value="Multi-Speaker Party & Venue Setup">
                          Multi-Speaker Party & Venue Setup
                        </option>
                        <option value="Warranty & Modular Spare Parts">
                          Warranty & Modular Spare Parts
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="support-email-input"
                        className="block font-mono text-[10px] uppercase tracking-widest text-aura-muted mb-1.5"
                      >
                        Your Email Address
                      </label>
                      <input
                        id="support-email-input"
                        data-testid="support-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="creator@studio.audio"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-aura-text placeholder:text-aura-muted/50 focus:outline-none focus:border-aura-accent"
                      />
                    </div>

                    {error && (
                      <p role="alert" className="text-xs text-red-400 font-mono">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      data-testid="support-submit"
                      className="w-full py-3 rounded-xl bg-aura-accent text-black font-mono text-xs font-semibold uppercase tracking-widest hover:bg-white transition-colors"
                    >
                      REQUEST ACOUSTIC DISPATCH
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Navigation Bar */}
      <div className="max-w-7xl mx-auto w-full pt-10 mt-10 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-aura-muted font-mono pointer-events-auto">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-aura-accent" />
          <span className="tracking-widest text-aura-text font-semibold">ALPHA ACOUSTICS</span>
          <span>•</span>
          <span>PRECISION CONSUMER & ARCHITECTURAL SOUND</span>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <a href="#hero" className="hover:text-aura-text transition-colors">
            01 / Flagship
          </a>
          <a href="#engineering" className="hover:text-aura-text transition-colors">
            02 / Tear-Down
          </a>
          <a href="#configurator" className="hover:text-aura-text transition-colors">
            03 / Studio
          </a>
          <a href="#collection" className="hover:text-aura-text transition-colors">
            04 / Collection
          </a>
          <a href="#campaign" className="hover:text-aura-text transition-colors">
            05 / Stories
          </a>
        </div>
      </div>
    </footer>
  );
};
