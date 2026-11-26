# ALPHA V17 — Unified Creative & Visual Direction

> **Brand Identity:** **ALPHA ACOUSTICS** — Sculpted Architectural Sound Systems.  
> **Narrative Spine (Preserved):** *Perception → Unfolding → Ripple Effect* — one continuous evolving 3D world, first-person spatial storytelling, discovery over conventional page navigation, and optional spatial Web Audio as a narrative companion.

---

## 1. Global Art Direction
**"Architectural Precision Meets Quiet Physical Luxury."**  
ALPHA sits at the intersection of **Cartier Watches & Wonders** (architectural pavilion serenity), **Apple Hardware Engineering** (uncompromising CNC industrial clarity), and **Bang & Olufsen / Dieter Rams** (tactile permanence in billet aluminum, smoked walnut, honed travertine, and brushed champagne brass).  
- **Never:** generic dark-SaaS purple gradients, neon wireframe glow, claymation dioramas, primitive toy furniture, or cluttered HUD telemetry.
- **Always:** real material contrast, grounded physical weight, generous negative space, and unobstructed product silhouettes.

---

## 2. Product Visualization Standard
1. **True Industrial Geometry:** Hero flagships (`Monolith 01`, `Reference Duo`, `Arc Cinema Bar`) and Sound Plaza systems authored/refined via **Blender 5.3 `.glb`** (Draco-compressed, `< 25k` tris per hero, `< 1 MB` per file) with genuine CNC edge chamfers, recessed baffle waveguides, visible woofer cone/surround depth, and detailed rear I/O heatsinks.
2. **Unified Fidelity Across Acts:** Eliminate the quality cliff between `TransducerModel` and `SpeakerLite`—a product seen in Flagship, Worlds, Sound Plaza, and Studio must share the same authentic industrial proportions and calibrated PBR materials.
3. **Zero Cartoon Emissive Outlines:** Trim rings are machined brushed champagne brass (`metalness: 0.92`, `roughness: 0.24`, `emissiveIntensity: 0.0–0.05`) lit by real HDRI reflections—not bright yellow neon tubes.

---

## 3. Environment Material Language
- **Primary Architectural Surfaces (CC0 1K WebP PBR):**
  - *Honed Basalt / Dark Travertine* (Flagship floor, Sound Plaza plinths)
  - *Smoked Fluted Walnut* (Flagship listening bays, Creator loft, Sanctuary paneling)
  - *Wet Coastal Granite* (Explorer headland)
  - *Satin Architectural Concrete & Bouclé Wool* (Social terrace, Sanctuary seating)
- **Hardware Surfaces:**
  - *Bead-Blasted / Anodized Billet Aluminum* (`MeshPhysicalMaterial` with subtle `clearcoat` & micro-roughness map)
  - *Woven Acoustic Cloth* (Kvadrat-inspired normal + roughness weave)
  - *Brushed Champagne Brass & Grade-5 Titanium* (anisotropic specular highlights)

---

## 4. Lighting Language
- **Foundation:** 1K CC0 **Poly Haven studio/architectural HDRI** driving physically accurate Image-Based Lighting (`<Environment files="/hdri/..." />`) across all metallic and satin surfaces.
- **Key & Rim Discipline:** Soft warm-bone key (`#f5efe6`, 3800K–4200K), restrained cool-slate architectural fill (`#7c94b8`), and sculpted champagne/cobalt rim separation—never harsh flat directional floodlights.
- **Physical Grounding:** Enable soft contact shadows (`<ContactShadows>` / targeted shadow-casting key light on high/medium tier + baked AO maps) so every speaker, credenza, and chair sits with unmistakable physical mass.
- **Tone Mapping:** `THREE.ACESFilmicToneMapping` (`exposure: 1.05–1.15`) with dithered atmospheric horizon fog to eliminate dark-mode gradient banding.

---

## 5. Camera Language
- **Focal Discipline:** `32°–35°` vertical FOV (portrait/architectural lens feel, minimizing perspective box distortion), tightening smoothly to `28°–30°` during `DRIVER MACRO` and Flagship bay inspection.
- **Choreography:** Quaternion-interpolated (`slerp`) continuous glides synced to `Lenis` + `GSAP ScrollTrigger` (`lagSmoothing(0)`).
- **Framing Law:** Every station rest point guarantees an **unobstructed product silhouette**—editorial copy lives strictly in intentional negative space and never overlaps a hero or flanking flagship speaker.

---

## 6. Motion Language (GSAP + Lenis + Motion + Emil Kowalski Craft)
- **World Scroll:** Weighted, calm, architectural momentum (Lenis + GSAP unified ticker).
- **UI Micro-Interactions:** Sub-300ms (`150–250ms`), custom `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `scale(0.97)` on `:active`, `scale(0.95) + opacity: 0` entry (never `scale(0)`), exit faster than enter, zero `transition: all`, touch hover gated via `@media (hover: hover) and (pointer: fine)`.
- **360° Product Orbit:** Momentum-damped drag rotation with pointer capture and multi-touch protection so hardware feels heavy and machined.
- **Reduced Motion:** Full `prefers-reduced-motion: reduce` compliance—disables virtual scroll inertia and camera sway while preserving instant, readable static compositions and color/opacity state feedback.

---

## 7. Typography Language
- **Pairing (Refined & Self-Hosted via `@fontsource` / local `.woff2` to eliminate FOUT/CLS):**
  - **Display Headlines:** `Space Grotesk` (or `Clash Display` via Fontshare self-hosted `.woff2`) — uppercase architectural authority, tight tracking (`-0.035em`), fluid `clamp()` scale.
  - **Editorial Accent:** `Instrument Serif` (italic) — quiet luxury warmth (*"in silence."*, *"One pursuit of sound."*).
  - **Body Copy:** `Plus Jakarta Sans` (or `Satoshi`) — crisp legibility, `1.55` line-height, WCAG AA contrast (`>= 4.5:1`).
  - **Technical Specs:** `IBM Plex Mono` (`tabular-nums`) — acoustic specs (`36 Hz–24 kHz`, `320W Bi-Amp`).
- **Anti-Template Copy Discipline (`scroll-craft`):** Remove generic `01 / THRESHOLD`, `01 / 08`, and `"SCROLL TO ENTER ↓"` badges where composition already directs the eye. Keep eyebrows sparse (at most one per major act).

---

## 8. Interaction Language
- **Discovery Over Menus:** Minimal floating top capsule (`FLAGSHIP` / `WORLDS` / `COLLECTION` / `STUDIO` expanding on demand) + optional Web Audio toggle + clean Cart/Saved drawer.
- **Card Restraint:** Replace heavy frosted SaaS boxes in 3D scenes with lightweight **Living Print** editorial captions + crisp **Lens Strip** / **Lens Arc** selectors. Use **Spotlight Grid** only in the 8-system Directory modal and **Accordion** only inside the Spec drawer.

---

## 9. World-Specific Identity Summary (Cohesive Yet Distinct)
| Act / World | Palette Accent | Material Signature | Lighting Mood | Emotional Beat |
|---|---|---|---|---|
| **Threshold & Flagship** | Warm Bone + Champagne Brass | Honed dark travertine + fluted smoked walnut + billet aluminum | Serene architectural skylight + warm 2700K coves | **Awe & Reverence (Peak)** |
| **01. Explorer** | Slate Twilight + Copper Lantern | Wet coastal granite + weathered cedar | Crisp Nordic blue-hour twilight + warm lantern | **Solitude & Resilience** |
| **02. Creator** | Warm Amber + Espresso Walnut | Smoked walnut + acoustic slats + wool rug | Intimate late-night desk lamp + vinyl warmth | **Focus & Craft** |
| **03. Social One** | Ember Gold + Deep Indigo | Architectural concrete + linen bouclé + warm firelight | Open-air penthouse dusk + distant city bokeh | **Energy & Poise** |
| **04. Sanctuary** | Terracotta Bronze + Charcoal | Fluted acoustic timber + matte stone-taupe wool | Warm private cinema cove glow | **Immersion & Calm** |
| **Sound Plaza** | Obsidian Slate + Brushed Brass | Honed stone plinths + brass floor inlay | Gallery rotunda spots (Lens Arc) | **Curated Discovery** |
| **Bespoke Studio** | Precision Titanium + Studio Bone | Satin slate turntable + CNC billet samples | Calibrated industrial design lab | **Ownership & Mastery** |
