# ALPHA V17 — Product Model Audit & Historical Recovery

> **Evidence Base:** Direct code inspection of `src/components/3d/TransducerModel.tsx`, `src/components/3d/speakerGeometries.ts`, `src/components/world/SpeakerLite.tsx`, `src/data/productData.ts`, git history (`2dfe8ed` → `08c6276`), and visual inspection of 8 V16 Chromium screenshots.

---

## 1. Current 3D Product Model Audit (What Is Wrong Today)

ALPHA has **8 catalog systems**, rendered through two divergent pipelines:
1. **Hero Pipeline (`TransducerModel.tsx`, 1,155 lines):** Used in Flagship (`Monolith 01`, `Reference Duo`, `Arc Cinema Bar`), `Atelier` Studio, and `ProductFocusPanel`.
2. **Exhibition / World Pipeline (`SpeakerLite.tsx`, 583 lines):** Used in Sound Plaza (`Exhibition.tsx`) and all 4 Persona Worlds (`PersonaWorlds.tsx`).

### Critical Product Quality Defects Observed in V16 Screenshots

| Product / Pipeline | Observed Defect in V16 Visual QA | Root Cause in Code | Impact |
|---|---|---|---|
| **All `SpeakerLite.tsx` models** (Sound Plaza & Worlds) | Look like **flat black boxes with bright yellow torus rings** (`chromium-exhibition.png`, `chromium-worlds-creator.png`, `chromium-worlds-social.png`). Drivers lack real recessed baffle depth, acoustic cones disappear into dark faces, and `emissiveIntensity` turns brass trim into neon rings. | `SpeakerLite.tsx` uses simplified `RoundedBoxGeometry` + surface-mounted `torusGeometry` rings with `emissiveIntensity: 0.22–0.65`, skipping the recessed baffle cutouts and sculpted waveguides of `TransducerModel`. | **Severe:** Sound Plaza and Persona Worlds look noticeably cheaper than the Flagship hero. |
| **`ALPHA Monolith 01`** (`TransducerModel.tsx`) | Good recognizable silhouette, but up close (`chromium-flagship-u000-hero.png`, `chromium-atelier.png`) the front panel is a single uniform extruded slab with a harsh horizontal specular streak, a flat cyan/yellow emissive bar, and visible geometric simplicity around the lower volume dial and side radiators. | Procedural `RoundedBoxGeometry` lacks true CNC edge chamfers, recessed fastener/seam channels, micro-beveled acoustic baffle pockets, and realistic rear heatsink fins / brass binding posts. | **High:** Limits "Macro Luxury" credibility in Studio and Focus 360° inspection. |
| **`ALPHA Reference Duo`** | In `chromium-worlds-creator.png`, the stereo pair sits oversized on the desk with flat-black faces and bright yellow circles; in `chromium-flagship-u084-master-trio.png`, the pair is partially covered by the `Monolith 01` glass card. | Uses `SpeakerLite` in Worlds and simplified dual-monolith geometry without dedicated bookshelf acoustic proportions, tweeter waveguide horns, or damped isolation stands. | **High:** Weakens flagship stereo-pair authority. |
| **`ALPHA Arc Cinema Bar` + `Terra Sub`** | In `chromium-worlds-sanctuary.png`, the bar has three thin yellow rings on a dark pill box; `Terra Sub` is a rounded cube with a glowing yellow ring. | Lacks sculpted top-firing Atmos acoustic array grilles, recessed fabric fascia, machined aluminum end-caps, and flush-mounted down/front woofer surround detail. | **High:** Reads as generic 3D primitive rather than $749–$1,248 flagship cinema hardware. |
| **`ALPHA Nomad Pro` & `Pulse Go`** | In `chromium-worlds-explorer.png` & `chromium-exhibition.png`, the carrying handle looks like a bent yellow noodle (`torus` arc) and `Pulse Go` looks like a red toy radio. | Primitive cylinder + tube handle geometry without tactical rubberized bumpers, recessed carabiner loop, tactile top buttons, or woven ballistic mesh. | **High:** Breaks rugged IP67 industrial realism. |
| **`ALPHA Titan 800`** | In `chromium-worlds-social.png`, looks like a giant monolithic black refrigerator with two bright yellow circles. | Oversized rounded box with minimal chassis sculpting, no recessed side carry handles, no rear bass-reflex port or top control deck. | **Medium-High:** Dominates the penthouse rooftop awkwardly. |
| **`ALPHA Magnetic Iso-Dock & Strap`** | In `chromium-exhibition.png`, looks like a plain silver puck with a floating black ring on top. | Simple cylinder + torus primitive; lacks braided leather/nylon strap geometry, machined knurled chamfer, and recessed pogo-pin brass contacts. | **Medium:** Looks like a placeholder prop next to speakers. |

---

## 2. Blender 5.3 + glTF 2.0 Upgrade Strategy (Preserving Accuracy)

- **Do NOT use AI-generated 3D meshes (Hunyuan3D)** to replace industrial speakers—precision acoustic hardware requires exact symmetry, clean chamfers, concentric driver geometry, and deterministic UV unwrapping.
- **DO use local Blender 5.3.0 (`blender --background --python`)** to author clean, precision-modeled, Draco-compressed `.glb` hero assets (`< 25k` triangles each, `< 1 MB` per model via `npx @gltf-transform/cli optimize --compress draco --texture-compress webp`) with named mesh parts (`chassis`, `baffle`, `woofer_cone`, `tweeter_dome`, `trim_ring`, `grille`, `radiators`, `rear_io`) so ALPHA's existing **Studio finish switcher, grille switcher, audio-reactive cone excursion, and cutaway explosion** continue to work seamlessly!
- **Unify `SpeakerLite` with LOD0/LOD1 GLB or upgraded shared geometry** so Sound Plaza and Persona Worlds display the **exact same industrial design fidelity** as Flagship and Studio—eliminating the jarring quality drop between acts.

---

## 3. Historical Recovery Audit (`2dfe8ed` → `08c6276`)

Inspecting the full 14-commit evolution in `C:\Users\GOD\.gemini\antigravity\scratch\aura-spatial-transducer`:

| Historical Milestone | Commit(s) | What Was Stronger / Worth Preserving or Recovering | What Regressed Later & Must Be Fixed in V17 |
|---|---|---|---|
| **Phase 0–3: Hero & Calm 5-Part Breakdown** | `2dfe8ed`, `fa2260a`, `2691bc5` | Clean, focused Monolith hero framing with zero visual clutter; calm, readable 5-part hardware breakdown (`InsideOverlay.tsx`). | Later commits added heavy frosted cards in Flagship Trio (`u084`) that overlap the flanking Reference Duo bay. **Recover:** Unobstructed framing + editorial caption placement. |
| **Phase 4–6: Organic Soundstage & Plaza Restraint** | `7ad3067`, `5e9d1bd` | Restrained Sound Plaza highlight discipline (no over-lit neon rings); clear visual separation between center hero and neighbors. | `SpeakerLite.tsx` emissive trim rings became too bright/cartoonish in `1ead74c`–`08c6276`. **Recover:** Subtle metallic brass reflections (driven by HDRI, not flat emissive glow). |
| **M2–M5: Perception → Unfolding → Ripple + Polyphonic Audio** | `f2ec795`, `3f225ce`, `f376ca1`, `ed80715` | Strong narrative arc (*Perception → Unfolding → Ripple*), quaternion camera choreography (`CameraDirector.tsx`), and polyphonic Web Audio engine (`audioEngine.ts`). | **Preserve intact:** Keep the quaternion camera engine, 5-act narrative spine, and Web Audio companion intact—do not regress them. |
| **V14–V16: 5-Act Scale-Up & 3-Product Flagship** | `1ead74c`, `bc0efd0`, `ab8bd38`, `6db9200`, `08c6276` | Solved major structural architecture: 3-product Flagship bays, 4 Persona Worlds, 5-product Sound Plaza arc, minimal on-demand `FLAGSHIP`/`WORLDS` nav pill, 7/7 passing Playwright E2E suite. | Scaling to 4 full architectural habitats + 8 products using only procedural primitives and 256px/512px CanvasTextures exposed the realism ceiling (blobby Explorer rocks, stick-figure Creator, cone bushes in Social One, flat `SpeakerLite` boxes). **Upgrade in V17:** Keep the V16 spatial architecture & camera choreography, and replace primitive geometry/textures with **Blender 5.3 `.glb` assets + CC0 1K PBR/HDRI + real shadow grounding**. |
