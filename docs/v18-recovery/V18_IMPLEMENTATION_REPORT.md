# ALPHA V18 — Master Implementation, Historical Recovery & QA Report

> **Date:** 2026-11-27  
> **Repository:** `D:\spideyy\Software Development\ALPHA`  
> **Active Branch:** `phase4-hybrid-redesign`  
> **Protected Pre-V18 Safety Reference:** `backup/pre-v18-f06f8c2` (`f06f8c2b9c7430c7033ea3c385c0178fd2bd8099`)  
> **Primary Hardware Verified:** Windows 11 · Intel Core i5-1135G7 · Intel Iris Xe Graphics (`0x00009A49`, D3D11)

---

## 1. Executive Summary & Historical Recovery

ALPHA V18 restored the strongest historical Collections / Sound Plaza architecture (`bc0efd0` + `6db9200` + `08c6276`), repaired critical lighting and Blender `.glb` driver occlusion regressions introduced in V17, elevated all four Persona Worlds (`Explorer`, `Creator`, `Social One`, `Sanctuary`) and `Bespoke Studio`, and preserved the constant-light Intel Iris Xe performance architecture.

### Git Milestones (Zero History Rewrites)
- **`backup/pre-v18-f06f8c2`** — Protected pre-V18 snapshot (`f06f8c2`).
- **`5863479`** — **Milestone 1:** Sound Plaza museum rotunda recovery, dynamic 360° `StationLightRig` tracking, `PRODUCT_BOUNDS` physical bounding-box normalization, Blender 5.3 boolean-recessed speaker driver pockets, and mobile 3-product framing.
- **`9aedf64`** — **Milestone 2:** Environment art direction across Explorer, Creator (recovered subtle seated human figure + matched `Reference Duo` pair), Social One, Sanctuary (eliminated floor blow-out and yellow stick sconces), Flagship, and Bespoke Studio.
- **Final Polish Commit** — Instanced Studio turntable degree ticks, standard PBR sample monolith shaders (cutting first-entry shader compile stall), refined desktop pointer-exit auto-return grace/margin logic in `ProductFocusPanel.tsx`, and this verification report.

---

## 2. Root Causes Identified & Fixed

| Area | Verified Forensic Root Cause | V18 Engineering Fix |
|---|---|---|
| **Blender 5.3 Speaker `.glb`s (`public/models/*.glb`)** | Solid `chassis_body` & `front_baffle` meshes lacked cutouts, entombing recessed tweeter domes, waveguides, parabolic cones, and brass phase plugs behind flat front slabs. | Added `cut_cylinder_pocket()` boolean difference cutouts + sealed inner acoustic baskets + spaced tweeter/woofer/dial margins in `scripts/blender/generate_alpha_assets.py`; regenerated all 11 `.glb` assets via headless Blender 5.3 CLI. |
| **Sound Plaza & Worlds Lighting (`StationLightRig.tsx`)** | `spotRef` lacked a dynamic `spotTarget` (always pointed at `[0,0,0]`), `exhibition` lights stayed static at `+Z` (leaving Exhibits 1–7 backlit), and `creator`/`social`/`sanctuary`/`atelier` coordinates pointed 15–52m away from actual stations. | Added dynamic `spotTarget` tracking, corrected all station world coordinates, implemented real-time 360° `activePhi` + hover spotlight gliding around `EXHIBITION_CENTER = [0, 0, -52]`, and synced Studio rim accent color to active finish — keeping total lights strictly invariant (`1 spot + 3 point`, 0 mid-scroll shader recompiles). |
| **Sound Plaza Architecture & Composition (`Exhibition.tsx`, `productData.ts`, `journey.ts`)** | `08c6276` stripped `bc0efd0`/`6db9200`'s circular basalt museum rotunda, brass inlays, radial spokes, oculus, and colonnade fins; wide products (`Arc Cinema Bar`) lacked custom plinth pads & bounds-aware camera framing; `SpeakerLite` `useEffect` missed async `<Suspense>` GLB material caching. | Restored honed basalt circular rotunda (`r=15.8m`), concentric brass inlay rings, instanced 8 radial spokes + 16 bronze colonnade fins + warm channels at `r=15.2m` (safely outside camera orbit, 3 draw calls total), overhead oculus halo, `PRODUCT_BOUNDS` scaling/plinth pads/inspection distances, desktop 5-product & mobile 3-product arcs, and lazy material-cache scanning in `SpeakerLite.tsx`. |
| **Washed-Out Pale Floors (`PersonaWorlds.tsx`, `MonolithHall.tsx`, `Exhibition.tsx`)** | Poly Haven `walnut/roughness.webp` and `stone/roughness.webp` multiplied material roughness down to `~0.22–0.31`, causing bright overhead studio HDRI + point lights to blow horizontal wood/stone floors out to glaring grey/white. | Removed glossy `roughnessMap` overrides on matte horizontal floors, calibrated true matte roughness (`0.80–0.92`) + `envMapIntensity` (`0.14–0.22`), and balanced Sanctuary/Social point light heights and intensities. |
| **Worlds Art Direction (`PersonaWorlds.tsx`)** | Creator had 24 gimmicky floating gold bars, wrong speaker model (`Monolith` on oversized `Iso-Dock` saucers), and missing seated figure; Social had glowing yellow floor visualizer rings and flat yellow pendant balls; Sanctuary had neon-yellow stick sconces; Explorer had blocky green pack & flat dark sky. | Removed all waveform bars & floor visualizer rings; recovered `6db9200`'s subtle seated figure in dark matte wool + matched `BlenderReferenceDuo` monitors on proportional `0.44x` `Iso-Dock`s; added bronze pendant dome shades & dark volcanic fire-bowl bed; replaced yellow stick sconces with recessed dark-bronze indirect wall-washers & woven linen floor lamp; enriched Explorer twilight sky shader, basalt deck piers, and strapped canvas pack. |
| **3D Inspection Auto-Return (`ProductFocusPanel.tsx`)** | `insideZone` started at `w * 0.08` (`102px` on 1280px), overlapping the top-left `Back to Collection` button (`left: 32px`) and triggering premature close during clicks/cycling. | Refined desktop exit zone (`x < 18 || y < 48 || y > h - 14`), added `900ms` post-open/cycle grace period and `1800ms` controlled delay, with immediate cancellation on pointer re-entry, click, drag, or keypress. |
| **Bespoke Studio (`Atelier.tsx`, `AtelierOverlay.tsx`)** | Header truncated `ALPHA Monolith 01` to `ALPHA Monolith ...`; top-left label touched speaker bezel; 24 individual degree-tick meshes + 10 physical clearcoat sample shaders slowed first mount. | Converted 24 degree ticks to 1 `<instancedMesh>`, switched CNC sample monoliths to crisp `meshStandardMaterial`, widened negative-space framing (`z = -63.5`), eliminated text truncation, and preserved explicit L/R arrows with synchronized lighting. |

---

## 3. Verification & Benchmark Evidence

### A. Production Build
- `npm run build` (`tsc && vite build`): **PASSED** (`0` TypeScript errors, `0` Vite errors).

### B. Automated Browser QA (Live Local Server `http://127.0.0.1:5174`)
- **Desktop Chromium (`tests/alpha-world.spec.ts`):** **6 / 6 PASSED**
  - `01` Homepage, sound toggle, zero bag UI, Flagship specs modal: **PASS**
  - `02` Worlds forward/reverse scroll through all 4 habitats + 2D schematic fallback restore: **PASS**
  - `03` Sound Plaza stepping, 3D inspection, cutaway toggle, product cycling, Back button & Esc return, category filter: **PASS**
  - `04` Collection Directory search, wishlist, compare modal: **PASS**
  - `05` Bespoke Studio tabs, architecture switch, finish + grille configuration, build spec save: **PASS**
  - `06` Ownership & Care warranty pillars & specialist dispatch: **PASS**
- **Mobile Chrome (`Pixel 5`, `390×844`):** **3 / 3 PASSED** (`01`, `03`, `05`).
- **Interactive Desktop Auto-Return & Studio L/R Verification (`verify-v18-interactions.mjs`):**
  - Pointer-exit `Returning to Collection…` banner: **PASS** (`true`)
  - Cancellation on pointer re-entry: **PASS** (`true`)
  - Automatic return after controlled delay: **PASS** (`true`)
  - Studio L/R explicit stepping (`Monolith 01 → Nomad Pro → Titan 800 → Arc Cinema Bar`) + Vermilion lighting sync: **PASS**
  - Runtime console / page errors: **`0`**.

### C. Intel Iris Xe Real GPU Performance (`scripts/perf-profile.mjs`)
Hardware: `ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11)`, Quality Tier: `medium` (`DPR = 1.0`).

| Metric | Pre-V17 Baseline (`e428251`) | V18 Dev (`127.0.0.1:5174`) | V18 Production Bundle (`vite preview`) |
|---|---|---|---|
| **Initial Load** | `>30,000 ms` (frozen) | `9,357 ms` | **`6,893 ms`** |
| **Median Frame Time (`p50`)** | Frozen | **`16.7 ms` (60 FPS)** | **`16.7 ms` (60 FPS)** |
| **95th Percentile (`p95`)** | Frozen | `100.0 ms` | **`50.1 ms`** |
| **Final JS Heap Memory** | `>150 MB` | `132 MB` | **`57 MB`** |
| **Flagship Trio** | Frozen (`214` calls) | `33 FPS` (`76` calls) | **`52 FPS` (`73` calls, `19.3k` tris)** |
| **Worlds (Explorer / Creator / Social)** | Stalled | **`58 / 60 / 60 FPS`** | **`60 / 57 / 48 FPS`** |
| **Sound Plaza (Full Rotunda + 5 Stage)** | Frozen | `70` calls (`60 FPS` steady inspect) | **`37 FPS` cold / `60 FPS` steady (`112` calls, `43k` tris)** |
| **Bespoke Studio** | Stalled | `23 FPS` (`94` calls) | **`58 FPS` (`96` calls, `39k` tris)** |
| **Console / Runtime Errors** | — | **`0`** | **`0`** |

---

## 4. Remaining Bottlenecks & Honest Trade-Offs
- **First-Visit Lazy-Mount Decode Spike:** On the very first scroll entry into `Worlds` / `Sanctuary` or `Sound Plaza`, decoding newly fetched `.glb` buffers and compiling their first-use WebGL pipelines produces a one-time single-frame hitch (`maxFrameMs` spike) on integrated Iris Xe; subsequent visits and reverse scrolling remain smooth because stations stay cached (`visited` sticky map) and draw calls stay under `~190`.
- **Main Bundle Size (`1.96 MB` raw / `571 kB` gzip):** Three.js + R3F + Drei + GSAP + Motion currently ship in a single Vite chunk; dynamic route/chunk splitting (`rolldownOptions.output.codeSplitting`) could reduce initial script parse time further without altering runtime 3D behavior.

---

## 5. Final Regression Checklist
- [x] Pre-V18 history preserved untouched (`backup/pre-v18-f06f8c2`)
- [x] All 8 real ALPHA products preserved with verified specs & prices
- [x] Five-Part Breakdown (`inside`) & `field` remain completely removed from main journey
- [x] Persistent HUD minimal with zero shopping bag icon; Wishlist/Compare/Spec drawers intact
- [x] Sound Plaza 5-product desktop composition & 3-product mobile composition visually verified
- [x] Sound Plaza 360° dynamic lighting verified at both `0°` (`Monolith 01`) and `180°` (`Arc Cinema Bar`)
- [x] Recessed copper tweeter domes, surrounds, parabolic cones & brass phase plugs clearly visible across GLB models
- [x] All 4 Worlds (`Explorer`, `Creator`, `Social One`, `Sanctuary`) visually inspected with calibrated matte PBR floors
- [x] Subtle seated Creator silhouette recovered without stealing focus
- [x] Bespoke Studio explicit L/R arrows, beveled CNC samples, synchronized finish lighting, and uncropped framing verified
- [x] Zero console errors across desktop and mobile QA runs
