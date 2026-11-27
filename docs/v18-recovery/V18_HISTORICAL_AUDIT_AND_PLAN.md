# ALPHA V18 — Historical Forensics, Collections Recovery Plan & Resource Mapping

> **Date:** 2026-11-27  
> **Repository:** `D:\spideyy\Software Development\ALPHA`  
> **Active Branch:** `phase4-hybrid-redesign`  
> **Protected Safety Reference:** `backup/pre-v18-f06f8c2` (`f06f8c2b9c7430c7033ea3c385c0178fd2bd8099`)

---

## 1. Complete Historical Forensics (Commits `2dfe8ed` → `f06f8c2` + Scratch `bc0efd0`..`08c6276`)

| Era / Commit(s) | Key Strengths | Regressions Introduced Later |
|---|---|---|
| **`2dfe8ed` → `90efc50`** (*Early Protected Sound Plaza*) | Dynamic spotlight (`spotRef`) + front gallery fill (`fillLightRef`) tracking `(tx, tz)` around all 8 plinths; crisp procedural 3D driver cones/horns in `SpeakerLite.tsx`. | Included legacy `inside` (Five-Part Breakdown) and `field` (WaveField) stations that fragmented scroll pacing; used uniform 8-ring layout where back plinths cluttered the background. |
| **`1ead74c`** (*Master 5-Act Transformation*) | Removed Five-Part Breakdown (`inside`) and `field` from the primary scroll spine; introduced continuous distance-weighted illumination hierarchy (`1.0 → 0.53 → 0.28 → 0.14`) and curated 3-spec editorial `ExhibitionOverlay`. | Still showed rear plinths across a flat circular disc. |
| **`bc0efd0` → `6db9200` → `08c6276`** (*V15–V16 Rotunda & 5-Product Arc*) | **Strongest Historical Sound Plaza Composition & Architecture:**<br>• `bc0efd0` / `6db9200`: Honed basalt circular museum floor, concentric machined brass floor inlay rings (`3.8m, 5.4m, 8.8m`) + 8 radial brass spokes, architectural rotunda colonnade fins, and overhead acoustic oculus halo.<br>• `6db9200`: Subtle seated human silhouette at Creator's vinyl/drafting desk.<br>• `08c6276`: Curated **5-Product Showroom Stage Curve** (`5.05m` camera distance, `1.22×` center dominance, `±1.92m` 1st neighbors, `±3.54m` 2nd neighbors, rear plinths recessed below `y = -2.1`). | • `08c6276` stripped out `bc0efd0`/`6db9200`'s circular basalt museum rotunda floor, brass radial inlays, colonnade fins, and overhead oculus—leaving pedestals on a plain dark square in an empty black void.<br>• Did not normalize bounding boxes across wide (`Arc Cinema Bar` `3.25m`) vs compact (`Pulse Go` `1.08m`, `Iso-Dock`) products, or reduce visible neighbor count on narrow mobile viewports. |
| **`7d75232` → `f06f8c2`** (*V17 Assets & Iris Xe Performance*) | Solved Intel Iris Xe 30s D3D11 shader freeze via constant-count `StationLightRig`, GPU-aware `medium` quality tier, sticky lazy station mounting, self-hosted `@fontsource` fonts, and 11 Blender 5.3 `.glb` models. | **Four Concrete V17 Regressions Identified:**<br>1. **`StationLightRig.tsx` broke Sound Plaza lighting on Exhibits 1–7:** Hardcoded Exhibition spotlight at `+Z` (`[0, 9.2, -39.8]`), so as `orbitPose` rotated around `EXHIBITION_CENTER` for Exhibits 1–7, the key light fell *behind* the products!<br>2. **`monolith_01.glb` front driver depth:** In `chromium-exhibition.png`, `monolith_01.glb`'s tweeter horn & woofer cone appeared as blank grey circles because the copper dome & phase plug were recessed behind the baffle face.<br>3. **Washed-out pale floors in Worlds:** Untinted CC0 `stone` & `walnut` albedo maps made Explorer's deck/cliff, Creator's timber floor, Social's terrace, and Sanctuary's floor look overly pale grey/white.<br>4. **Creator seated figure removed:** `7d75232` replaced `6db9200`'s subtle seated human silhouette with an empty white lounge chair (violating Section 8's directive to preserve the subtle seated figure). |

---

## 2. Historical Recovery Plan (Selective, Non-Destructive Synthesis)

### A. Best Historical Baseline to Recover
- **Sound Plaza / Collections (`Exhibition.tsx`, `ExhibitionOverlay.tsx`, `StationLightRig.tsx`, `journey.ts`):**
  - Combine **`08c6276`'s 5-Product Showroom Stage Curve & eye-level `orbitPose`** + **`6db9200` / `bc0efd0`'s Honed Basalt Museum Rotunda Floor, Concentric Brass Inlay Rings, Radial Brass Spokes, Overhead Oculus Halo, and Instanced Bronze Colonnade Fins** (implemented via a single `<instancedMesh>` = **2 draw calls** total instead of 32!).
  - Restore **`1ead74c` / `08c6276`'s dynamic orbiting key + fill + rim + hover spotlight tracking** inside `StationLightRig.tsx` (computing `(tx, tz)` dynamically from `exhibitProgressAt(world.progress)` and `world.stationHoveredPos`), keeping scene light count **100% constant** (`1 spot + 3 point`) so Intel Iris Xe never recompiles shaders!
  - Implement **true bounding-box normalization** (`PRODUCT_BOUNDS` table for all 8 catalog items) controlling per-product normalized scale, plinth pad width, vertical seating, camera framing distance in `getFocusPose`, and **mobile 3-product framing** (`dist <= 1.35` on mobile so the center product stays large & dominant!).
  - Add **desktop controlled pointer-exit auto-return** (with re-entry/drag cancellation) + **explicit mobile Back button** on 3D inspection (`ProductFocusPanel.tsx` / `App.tsx`).
- **Blender `.glb` Hardware Models (`scripts/blender/generate_alpha_assets.py`):**
  - Fix `monolith_01.glb` & all speaker `.glb` baffle cutouts/offsets in Blender 5.3 so recessed copper tweeter domes, ribbed parabolic woofer cones, elastomer surrounds, and machined brass phase plugs are 100% visible and sculptural at every angle!
- **Creator (`PersonaWorlds.tsx`):**
  - Recover **`6db9200`'s subtle seated human silhouette** (refined with understated dark matte wool tailoring, seated at the vinyl/drafting desk without stealing focus), restore warm smoked-walnut floor tint, and remove the 24 floating waveform bars so the workspace feels authentic and grounded.
- **Explorer, Social One & Sanctuary (`PersonaWorlds.tsx`):**
  - **Explorer:** Rebuild terrain & basalt cliff strata with deep volcanic slate/moss material transitions, layered sea-stack horizon depth, integrated timber expedition shelter, and negative-space HUD placement.
  - **Social One:** Recognizable architectural rooftop terrace with dark honed basalt slabs, perimeter parapet & glass-steel railings, overhead architectural pergola, warm fire-table glow, surrounding skyline depth, and zero music-visualizer floor rings.
  - **Sanctuary:** Restore warm smoked-walnut floor & dark wool rug, replace the harsh bright-yellow stick sconce with a refined recessed bronze indirect wall-washer, and preserve clean cinema framing.
- **Studio (`Atelier.tsx`, `AtelierOverlay.tsx`):**
  - Refine beveled physical CNC material sample monoliths, ensure explicit Left/Right configuration arrows (no autonomous cycling), keep full product uncropped, and sync `StationLightRig` accent color smoothly with selected finish.

---

## 3. Resource-to-Problem Mapping (Verified Tools Only)

| Actual Problem | Verified Resource / Technique | Intended Measurable Result |
|---|---|---|
| `monolith_01.glb` driver cones appear flat grey in Sound Plaza | **Blender 5.3 CLI (`bpy`)** boolean/pocket recess + ribbed cone & protruding copper dome/phase plug | Crisp 3D tweeter waveguide, copper dome, surround, and phase plug visible in Sound Plaza & Worlds |
| Sound Plaza Exhibits 1–7 lose front key light as camera orbits | **`StationLightRig.tsx`** dynamic polar tracking (`activePhi` around `EXHIBITION_CENTER`) | Full 3-point museum key/fill/rim illumination on all 8 products with **0 shader recompiles** |
| Sound Plaza floats in black void without museum architecture | **`bc0efd0` / `6db9200` historical recovery** + Three.js `<instancedMesh>` rotunda colonnade + CC0 basalt PBR | Recognizable luxury museum rotunda at `< 95` total draw calls |
| Different product sizes (`3.25m` soundbar vs `1.08m` portable) scale unevenly | **Calculated per-product bounding-box normalization (`PRODUCT_BOUNDS`)** | Consistent visual mass, custom wide plinth pad for soundbar/duo, mobile 3-product dominance |
| Pale washed-out floors in Explorer, Creator, Social, Sanctuary | **CC0 Poly Haven 1K WebP PBR maps** (`granite`, `walnut`, `stone`, `fabric`) with calibrated physical albedo tints | Wood reads as smoked walnut; basalt reads as volcanic stone; metal reads as anodized aluminum |
| Intel Iris Xe frame-rate & load time | **GPU-aware `quality.ts`** + **sticky lazy mounting** + **constant 7-light rig** + **`@gltf-transform/cli`** | Sustained `45–60 FPS` across acts, `0` mid-scroll shader freezes, `0` console errors |
