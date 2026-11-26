# ALPHA V17 — Shader, PBR Material & HDRI Lighting Research

> **Core Quality Rule:** Do **not** add a shader to solve a geometry problem. Do **not** add bloom to solve poor lighting. Do **not** use post-processing to hide poor materials. Fix the **HDRI**, **PBR texture maps**, and **contact grounding** first.

---

## 1. Root-Cause Diagnosis of Current ALPHA Material & Lighting Flatness

Direct inspection of `src/components/world/WorldCanvas.tsx` and `src/world/materials/acousticTextures.ts` plus 8 V16 visual QA screenshots revealed four specific bottlenecks:

1. **Procedural 256px `<Environment>` with 5 Flat `<Lightformer>` Rectangles:**
   - Produces harsh horizontal band reflections across flat speaker baffles (clearly visible on `Monolith 01` in `chromium-flagship-u000-hero.png` and `chromium-atelier.png`) and lacks realistic ambient bounce variation for brushed metals and anodized finishes.
2. **256px–512px 2D `CanvasTexture` Approximations (`acousticTextures.ts`):**
   - `getBrushedNormalTexture()` draws 1px horizontal random streaks, which looks streaky/synthetic up close.
   - `getStoneConcreteMaps()` and `getWoodGrainMaps()` lack realistic macro/micro roughness variation and ambient occlusion (AO) maps—causing walls in *The Creator* and *The Sanctuary Builder* to read as flat striped boxes and rocks in *The Explorer* to look like smooth glossy plastic pillows.
3. **Zero Real Shadow Grounding (`shadows` disabled on `<Canvas>`):**
   - `WorldCanvas.tsx` has no shadow-casting key light (`castShadow` / `receiveShadow`) and no `<ContactShadows>` or baked AO maps on furniture/plinths. Only flat `BlobShadow` discs are used under a few objects, making credenzas, sofas, speakers, and material blocks appear detached from floors.
4. **Uncalibrated Emissive Accents:**
   - Thin bright-yellow torus rings on `SpeakerLite.tsx` (`emissiveIntensity: 0.22..0.65`) read as flat cartoon outlines in Sound Plaza and Persona Worlds instead of machined champagne-brass chamfer rings catching real HDRI highlights.

---

## 2. Verified PBR & HDRI Upgrades (CC0 Sources)

All external maps must follow `~/.gemini/antigravity/knowledge/design-resources/textures.md` and `performance.md` budgets:
- **Total texture payload budget:** `< 10 MB` desktop / `< 4 MB` mobile (target `< 3.5 MB` total for ALPHA V17 using 1K WebP + 1K `.hdr`).
- **Resolution caps:** Hero product & architectural hero surfaces `1024×1024` WebP; secondary props `512×512` WebP; HDRI `1K` (`.hdr` or `.exr` ≤ 1.5 MB).

| Surface / Role | Recommended CC0 Source | Maps Needed | Target Resolution & Format | ALPHA Application |
|---|---|---|---|---|
| **Global Studio / Architectural HDRI** | **Poly Haven** (`polyhaven.com/hdris`, CC0 — e.g., *studio_small_09* or *modern_buildings_2* / soft architectural studio) | 1× equirectangular `.hdr` | `1K` (~1.0–1.5 MB) | Replaces flat `<Lightformer>`-only `<Environment>` in `WorldCanvas.tsx` for lifelike metallic specular rolloff on anodized aluminum, titanium, and brass. |
| **Honed Limestone / Travertine** | **Poly Haven** / **AmbientCG** (CC0) | `color`, `roughness`, `normal`, `ao` | `1024×1024` WebP (~180 KB set) | Flagship Showroom architectural floor, monolithic plinths, and Sound Plaza rotunda deck. |
| **Smoked Architectural Walnut** | **Poly Haven** / **AmbientCG** (CC0) | `color`, `roughness`, `normal` | `1024×1024` WebP (~160 KB set) | Flagship Reference Duo & Arc credenzas, *Sanctuary Builder* acoustic slat walls, *Creator* studio desk. |
| **Coastal Wet Basalt / Granite** | **Poly Haven** / **AmbientCG** (CC0) | `color`, `roughness`, `normal`, `ao` | `1024×1024` WebP (~200 KB set) | *The Explorer* coastal headland rocks—eliminates glossy blobby plastic look immediately. |
| **Anodized / Bead-Blasted Aluminum** | **AmbientCG** (`Metal032` / `Metal049`, CC0) | `roughness`, `normal` | `512×512` WebP (~80 KB set) | `TransducerModel` & `SpeakerLite` enclosures (paired with `MeshPhysicalMaterial` subtle `clearcoat: 0.15`, `metalness: 0.85–0.92`). |
| **Woven Acoustic Fabric (Kvadrat-style)** | **Poly Haven** / **AmbientCG** (CC0) | `color`, `roughness`, `normal` | `512×512` WebP (~90 KB set) | Studio grille selector (`Woven Acoustic`) and Sanctuary/Social sofa upholstery. |

---

## 3. Selective GLSL Shader Strategy (LYGIA / Three.js)

Keep custom shaders **surgical, lightweight, and purposeful**:

| Shader | Current State | V17 Upgrade | Performance Cost |
|---|---|---|---|
| **Atmospheric Horizon Sky (`WorldCanvas.tsx`)** | Simple 3-color vertical gradient sphere (`#05070c` → `#1c2740`). | Upgrade with smooth Rayleigh-inspired horizon scattering + subtle dithered noise (via **LYGIA** `generative/random` or blue-noise dither) to eliminate dark-mode color banding across all 5 acts. | Negligible (1 draw call) |
| **Flagship Floor Acoustic Ripple (`MonolithHall.tsx`)** | Additive concentric sine rings. | Refine with **LYGIA** smooth radial attenuation + subtle Fresnel grazing visibility so ripples feel like projected architectural light rather than flat HUD rings. | Negligible (1 draw call) |
| **Anisotropic Brushed Metal Micro-Detail** | `512px` procedural horizontal line `CanvasTexture`. | Use Three.js `0.187.0` native `MeshPhysicalMaterial` (`anisotropy`, `anisotropyRotation`, `clearcoat`, `envMapIntensity`) paired with subtle 512px CC0 brushed roughness map. Zero custom shader maintenance needed! | Built-in Three.js PBR |
| **Volumetric Light Shafts (`LightShaft.tsx`)** | Basic translucent cone. | Add Fresnel edge falloff (`pow(abs(dot(vNormal, vViewDir)), 2.2)`) so architectural skylight beams dissolve softly with zero hard polygon edges. | Negligible |
| **Post-Processing Bloom / Chromatic Aberration** | Disabled. | **Keep disabled by default.** Real ACES Filmic tone mapping + calibrated HDRI + crisp emissive micro-LEDs look more luxurious and run 2× faster on mobile and Playwright Chromium. | Zero overhead |
