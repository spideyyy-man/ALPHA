# ALPHA V17 — Environment Art Direction & World-by-World Audit

> **Evidence Base:** Direct visual inspection of all 6 architectural/habitat screenshots from V16 (`hero`, `master-trio`, `explorer`, `creator`, `social`, `sanctuary`, `exhibition`, `atelier`) and code audit of `MonolithHall.tsx`, `PersonaWorlds.tsx`, `Exhibition.tsx`, and `Atelier.tsx`.

---

## 1. Cross-World Environmental Defects Identified in V16

1. **Floating-in-Void Syndrome:** Pitch-black sky/backdrop voids behind Flagship bays, Explorer coastal cliffs, and Sound Plaza make architectural stages feel like isolated dioramas instead of continuous physical places.
2. **Zero Shadow Contact / AO Grounding:** Without real cast shadows or baked contact AO (`<ContactShadows>` / shadow-mapped key light), credenzas, sofas, speakers, rugs, and CNC material blocks appear to hover 2–5cm off the floor.
3. **Primitive Placeholder Props Breaking Immersion:**
   - *The Explorer:* Smooth, glossy grey pillow-like basalt blobs (`chromium-worlds-explorer.png`) + harsh yellow glowing strip under the wooden deck.
   - *The Creator:* Capsule/cylinder stick-figure human on a stool (`chromium-worlds-creator.png`) + flat vertical wall stripes.
   - *The Social One:* Four literal geometric cones (`coneGeometry`) acting as rooftop planters behind blocky sofas (`chromium-worlds-social.png`) + primitive dark-box skyline with uniform glowing rectangles.
   - *The Sanctuary Builder:* Blocky pink armchair primitive + flat dark-blue wall planes + harsh yellow vertical stick light (`chromium-worlds-sanctuary.png`).
   - *Studio (`Atelier`):* Flat toy-like material sample slabs lined up behind a harshly streaky brushed-metal turntable (`chromium-atelier.png`).

---

## 2. World-by-World V17 Art Direction & Recovery Plan

### Act 01 & 02 — Threshold & Flagship Luxury Showroom (`SilenceTunnel.tsx`, `MonolithHall.tsx`)
- **Identity:** *Cartier / Bang & Olufsen Architectural Listening Pavilion.*
- **Architecture:** Replace floating flat bay backdrops with a unified, continuous architectural pavilion:
  - **Floor:** Honed dark basalt/travertine stone (CC0 1K PBR albedo + roughness + normal + AO) with recessed brushed-bronze floor inlays and subtle `MeshReflectorMaterial` (roughness-modulated, never mirror-plastic).
  - **Flanking Bays (`Reference Duo` left, `Arc Cinema Bar` right):** Recessed architectural alcoves framed by fluted smoked walnut slats, warm indirect 2700K cove light wash, and solid stone-and-walnut monolith credenzas grounded with contact shadows.
  - **Lighting:** Soft overhead architectural skylight soffit (HDRI + soft key spot + warm cove bounce). Remove flat neon glow bars; let real HDRI specular highlights sculpt the CNC chamfers of all three flagships.
  - **Overlay Restraint:** In Master Trio (`u = 0.84`), anchor the product caption compactly at bottom-left *outside* the Reference Duo silhouette, or keep Trio pure editorial + bottom switcher pill so all 3 flagships breathe unobstructed.

### Act 03 — Four Grounded Human Listening Worlds (`PersonaWorlds.tsx`)

| World | Listener & Products | V16 Defect to Eliminate | V17 Physical Art Direction |
|---|---|---|---|
| **01. The Explorer** | Coastal Basalt Headland (`Nomad Pro` + `Pulse Go`) | Glossy blobby pillow rocks, harsh yellow under-deck strip, pitch-black sky. | **Photographic Nordic/Pacific twilight coast:** Faceted, displaced basalt rock formations with CC0 1K wet-granite PBR maps (`roughness: 0.35–0.75`, real normal/AO), weathered cedar trail deck grounded into rock, soft twilight atmospheric horizon gradient (no black void), warm brass camp lantern glow. |
| **02. The Creator** | Midnight Listening Loft (`Reference Duo` + `Iso-Dock`) | Primitive stick-figure human on stool, oversized flat-black speakers on desk, harsh floor sheen. | **Architectural acoustic studio:** Remove the primitive stick-figure human (empty warm-lit listening chair + spinning vinyl record + warm task lamp tells a far more luxury story than a low-poly mannequin!). Add beveled walnut studio desk, realistic acoustic slat diffuser wall with real depth & shadow, matte wool rug, and properly scaled Blender-crafted `Reference Duo` on isolation stands. |
| **03. The Social One** | Penthouse Sky Terrace (`Titan 800`) | 4 literal green cones as bushes, blocky sofas, flat dark-box skyline, giant flat-black speaker box. | **Modernist rooftop architectural lounge:** Replace cone bushes with sculpted architectural planters + organic multi-frond olive/grass silhouettes (or clean minimalist concrete/travertine fire-table architecture), tailored low-profile linen/bouclé lounge seating with real cushion chamfers, layered atmospheric city horizon with depth-faded warm architectural light bokeh, and recessed warm fire-table ember glow. |
| **04. The Sanctuary Builder** | Private Screening Sanctuary (`Arc Cinema Bar` + `Terra Sub`) | Blocky pink armchair, flat navy walls, glowing yellow stick sconce. | **Warm acoustic private cinema:** Dark charcoal-walnut acoustic fluted paneling with real recessed depth, warm bronze linear wall washers (indirect light, not glowing yellow sticks), tailored low-slung architectural lounge seating in warm stone-taupe woven wool, ultra-thin micro-bezel cinema wall, and Blender-refined `Arc Cinema Bar` + `Terra Sub` grounded on a travertine console. |

### Act 04 — Sound Plaza (`Exhibition.tsx`)
- **Identity:** *Architectural Rotunda Collection Stage (Lens Arc).*
- **Upgrades:**
  - Replace `SpeakerLite` box-and-ring proxies with unified high-craft product geometry/GLBs so every one of the 8 systems looks museum-grade.
  - Ground the 5-product rotary stage inside a subtle architectural colonnade horizon (eliminating the stark black void) with honed stone plinths, crisp recessed brass ring inlays, and legible engraved-style plinth plates.

### Act 05 — Bespoke Studio (`Atelier.tsx`)
- **Identity:** *Industrial Design Material & Acoustics Laboratory.*
- **Upgrades:**
  - Replace flat streaky turntable floor with a calibrated satin-slate / brushed-gunmetal inspection plinth with soft `<ContactShadows>` and clean radial degree ticks.
  - Replace background "toy block" swatches with refined architectural material monoliths (chamfered CNC billet samples set at oblique angles on a recessed gallery shelf) that reflect the real HDRI accurately.
  - Ensure `FRONT`, `3/4 PROFILE`, `DRIVER MACRO`, `REAR I/O`, and `CUTAWAY` showcase genuine Blender-modeled hardware details (rear binding posts, CNC heatsink fins, internal acoustic drivers).
