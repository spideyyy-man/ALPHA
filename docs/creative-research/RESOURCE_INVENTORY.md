# ALPHA V17 — Creative Resource Inventory & Ecosystem Audit

> **Audit Date:** 2026-11-27  
> **Scope:** Local Windows development environment, Antigravity knowledge base, Spideyy Engineering OS (`D:\spideyy\_engineering-os`), `D:\spideyy\AI Engineering Ecosystem`, ALPHA repository (`d:\spideyy\Software Development\ALPHA`), installed CLI/DCC tools, and MCP integrations.  
> **Policy:** HYATT company projects are strictly excluded. No unverified integrations or credentials are claimed or exposed.

---

## 1. Discovered Local Knowledge Bases & Repositories

| Location | Verified? | Contents | Role for ALPHA V17 |
|---|---|---|---|
| `C:\Users\GOD\.gemini\antigravity\knowledge\design-resources\` | **Yes** | 16 curated guides: `INDEX.md`, `typography.md`, `colors.md`, `ui-components.md`, `icons.md`, `illustrations.md`, `backgrounds.md`, `inspiration.md`, `motion.md`, `3d-assets.md`, `shaders.md`, `textures.md`, `photography.md`, `video.md`, `accessibility.md`, `performance.md` | Primary design intelligence standard (OKLCH tokens, R3F budgets, PBR texture caps, GSAP + Lenis sync, WCAG AA). |
| `C:\Users\GOD\.gemini\knowledge\design-intelligence.md` | **Yes** | Global creative engineering & anti-slop guidelines | Anti-slop audit gate before shipping UI overlays. |
| `D:\spideyy\_engineering-os\registry\skills-index.json` | **Yes** | 432 indexed skills across `.agents/skills` (canonical), `.claude/skills`, `.gemini/skills` | Skill lookup without duplicating installations. |
| `D:\spideyy\_engineering-os\repos\` | **Yes** | 39 cloned upstream reference repos (Blender skills, GSAP skills, Emil Kowalski skills, Scroll Craft, MotionSites, Motionstack, React Bits, shadcn/ui, Magic UI, Aceternity, WebGL Fluid, Liquid Logo, Three Geospatial, etc.) | Pattern extraction & verified code references (not global runtime installs). |
| `D:\spideyy\AI Engineering Ecosystem\catalog\REPOSITORY-CATALOG.md` | **Yes** | Canonical provenance & status ledger for all collected repositories and non-repo capabilities | Prevents guessing unresolved labels (explicitly flags Bang Motion, Huashu Art Motion, Dreamloop, StringTune as non-repo research references). |
| `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe` | **Yes** | **Blender 5.3.0** (build 2026-11-10) installed locally | Headless `--background --python` modeling, baking, and glTF 2.0 / `.glb` export pipeline. |

---

## 2. Master Categorized Resource Inventory

Classification key:
- **Installed & Usable** — Already in ALPHA `package.json` or verified executable on this machine.
- **Connected Integration** — Active MCP server or native plugin in the current Antigravity session.
- **Local, Not Integrated** — Exists on disk (tool, cloned repo, or skill) but not yet wired into ALPHA.
- **External (Accessible)** — Verified public web resource/CDN/npm package usable on demand.
- **Reference Only** — Design inspiration, gallery, or pattern source; not installed as code.
- **Unavailable / Unresolved** — Not connected in Antigravity, not installed, or no verified upstream repository.

| Resource | Category | Exists? | Accessible? | Verified? | Classification | License | Best Use in ALPHA V17 |
|---|---|---|---|---|---|---|---|
| **Three.js (`0.187.0`)** | Core 3D | Yes (`package.json`) | Yes | Yes | Installed & Usable | MIT | Core WebGL renderer, PBR materials, custom GLSL shaders, PMREM/HDRI lighting. |
| **React Three Fiber (`9.8.2`)** | Core 3D | Yes (`package.json`) | Yes | Yes | Installed & Usable | MIT | Declarative 3D scene graph, `useFrame` choreography, canvas lifecycle. |
| **@react-three/drei (`10.7.9`)** | Core 3D | Yes (`package.json`) | Yes | Yes | Installed & Usable | MIT | `Environment`, `useGLTF`, `ContactShadows`, `MeshReflectorMaterial`, `PerformanceMonitor`, `shaderMaterial`. |
| **pmndrs/three-stdlib** | Core 3D | Transitive (via Drei) | Yes | Yes | Installed & Usable | MIT | `RoundedBoxGeometry`, `RGBELoader`, `DRACOLoader`, `KTX2Loader`, `RoomEnvironment`. |
| **GSAP (`3.15.1`) + `@gsap/react`** | Motion | Yes (`package.json`) | Yes | Yes | Installed & Usable | Standard GreenSock | Master scroll timelines, `ScrollTrigger`, `useGSAP()` cleanup, `gsap.matchMedia()` reduced-motion. |
| **Lenis (`1.3.27`)** | Motion | Yes (`package.json`) | Yes | Yes | Installed & Usable | MIT | Unified virtual smooth scroll synced to GSAP ticker (`lagSmoothing(0)`). |
| **Motion (`14.14.0`)** | Motion | Yes (`package.json`) | Yes | Yes | Installed & Usable | MIT | React overlay enter/exit transitions, hardware-accelerated `x`/`y`/`scale`, spring micro-interactions. |
| **Tailwind CSS v4 (`4.3.5`)** | UI / Styling | Yes (`package.json`) | Yes | Yes | Installed & Usable | MIT | OKLCH semantic tokens, fluid `clamp()` typography, editorial overlay styling. |
| **Lucide React (`1.77.0`)** | Icons | Yes (`package.json`) | Yes | Yes | Installed & Usable | ISC | Consistent `1.5px` stroke icons across HUD, Studio, and Commerce overlays. |
| **Playwright (`1.65.1`)** | QA / Testing | Yes (`package.json`) | Yes | Yes | Installed & Usable | Apache 2.0 | Automated visual & interaction regression suite across desktop & mobile viewports. |
| **Chrome DevTools MCP** | QA / Perf | Yes (MCP server) | Yes | Yes | Connected Integration | Built-in | Live console/WebGL warning checks, LCP/INP profiling, a11y & memory audits. |
| **Mobbin Plugin/Skills** | Design Research | Yes (Plugin) | Yes | Yes | Connected Integration | Commercial / Plugin | Auditing production commerce, configurator, and mobile sheet UX flows. |
| **Blender 5.3.0** | 3D Modeling | Yes (`Program Files`) | Yes (CLI) | Yes (`--version`) | Local, Not Integrated | GPLv3 | Authoring true chamfered CNC speaker `.glb` models, furniture/architectural hero props, and baked AO maps via headless `bpy` scripts. |
| **Blender Skills (28+ skills)** | 3D Workflow | Yes (`.agents/skills/blender-*`) | Yes (docs/scripts) | Yes | Local, Not Integrated | Open Source | `blender-web-pipeline`, `blender-hardsurface-modeling`, `blender-pbr-materials`, `blender-lighting-lookdev` recipes for ALPHA's GLB pipeline. |
| **Blender MCP (`ahujasid`)** | 3D Bridge | Repo cloned only | **No** (port 9876 closed, not in Antigravity MCP) | Yes | **Unavailable / Unresolved** (in Antigravity) | MIT | **Do not pretend to use.** Use headless Blender 5.3 CLI (`blender --background --python`) instead. |
| **glTF-Transform (`@gltf-transform/cli`)** | Optimization | Not global; via `npx` | Yes (`npx`) | Yes (documented) | External (Accessible) | MIT | Post-export Draco/Meshopt + WebP texture compression for all Blender `.glb` exports (< 2 MB target). |
| **FFmpeg (`9.0.2`) + `ffmpeg-skill`** | Media | Yes (in PATH + skill) | Yes | Yes | Local, Not Integrated | LGPL/GPL | Optional media compression if video textures or motion reels are ever added. |
| **Poly Haven (HDRI & Textures)** | PBR / HDRI | External (`polyhaven.com`) | Yes | Yes | External (Accessible) | **CC0** | 1K studio/architectural `.hdr` environment map + CC0 travertine, walnut, brushed aluminum, and basalt PBR texture maps (1K WebP). |
| **AmbientCG** | PBR Materials | External (`ambientcg.com`) | Yes | Yes | External (Accessible) | **CC0** | Supplemental 1K CC0 PBR sets (acoustic linen/wool, honed concrete, anodized metal roughness/normal). |
| **LYGIA Shader Library** | Shaders | External (`lygia.xyz`) | Yes | Yes | External (Accessible) | MIT | Modular GLSL noise, Fresnel, and lighting helpers for acoustic wavefields and brushed anisotropy. |
| **ShaderToy / Book of Shaders** | Shaders | External | Yes | Yes | Reference Only | Per-shader / OSS | Algorithmic reference for domain-warped acoustic ripples, subtle film grain, and atmospheric depth. |
| **Emil Kowalski Skills (`emil-design-eng`)** | Motion / UI Craft | Yes (`.agents/skills/`) | Yes | Yes | Local, Not Integrated | Open Source | UI polish rules: `< 300ms` transitions, `scale(0.97)` active press, custom `--ease-out`, `clip-path` wipes, `@media (hover: hover)` gating. |
| **GSAP Official Skills (`gsap-*`)** | Motion | Yes (`.agents/skills/gsap-*`) | Yes | Yes | Local, Not Integrated | MIT | `ScrollTrigger` best practices, `refreshPriority`, `useGSAP()` cleanup, `containerAnimation` rules. |
| **Scroll Craft (`nateherkai`)** | Scroll Craft | Yes (`.agents/skills/scroll-craft`) | Yes | Yes | Local, Not Integrated | Open Source | Anti-template discipline: remove `01 / 06` counters, remove "Scroll to enter" cliches, enforce feeling curve & engineered emotional peak. |
| **Motion Pattern Library** | Motion / Cards | Yes (`.agents/skills/motion-pattern-library`) | Yes | Yes | Local, Not Integrated | Local | Mapping 18 card motifs & 10 3D styles with strict resting/trigger/pivot/reduced-motion contracts. |
| **MotionSites Web Builder** | Inspiration / Motion | Yes (`.agents/skills/motionsites-web-builder`) | Yes (local examples; MCP not connected) | Yes | Local, Not Integrated | Open Source | Reference craft rubric (`references/craft.md`, `references/review.md`) and visual QA discipline. |
| **Motionstack (`discover-dmc`)** | Motion | Yes (`_engineering-os/repos/`) | Yes | Yes | Reference Only | Open Source | Reference patterns only (deduplicated against official `gsap-*` skills). |
| **Fontshare / Fontsource** | Typography | External (`fontshare.com`, `fontsource.org`) | Yes | Yes | External (Accessible) | Free Commercial / OFL | Self-host ALPHA's font families (`@fontsource` / local `.woff2`) to eliminate Google Fonts network latency and CLS. |
| **shadcn/ui, Origin UI, 21st.dev, Motion Primitives** | UI Primitives | Cloned repos / Web | Yes | Yes | Reference Only / Selective Copy | MIT | Copy-paste accessible primitives only for Commerce drawer, Studio controls, and Keyboard focus rings—never generic SaaS cards in 3D space. |
| **React Bits, Magic UI, Aceternity UI** | UI Effects | Cloned repos | Yes | Yes | Reference Only | MIT (Free tier) | Selective inspection for micro-interactions; reject noisy neon/SaaS marketing effects. |
| **WebGL Fluid Simulation (`PavelDoGreat`), Liquid Logo (`paper-design`), Three Geospatial (`takram`)** | Creative WebGL | Cloned in `_engineering-os/repos/` | Yes | Yes | Reference Only | MIT / Open Source | Study atmospheric sky scattering (`three-geospatial`) and fluid velocity fields; do not bloat ALPHA bundle. |
| **Hunyuan3D / UniRig** | AI 3D Gen | Not installed locally | No | Checked | Unavailable / Unresolved | External | **Rejected for products:** Do not replace precision industrial speakers with AI-generated approximations. Only viable for optional organic background props if ever provisioned. |
| **MagicaVoxel / VoxEdit / Goxel / Vox Editor** | Voxel 3D | Not installed locally | No | Checked | Unavailable / Unresolved | Freeware / OSS | **Rejected:** Voxel aesthetic conflicts with ALPHA's luxury physical audio industrial design. |
| **Bang Motion / Huashu Art Motion / Dreamloop / StringTune / Kawaii Text / Prompt Motion** | Motion Refs | Listed in `REPOSITORY-CATALOG.md` as non-repo | Unresolved | Verified in catalog | Unavailable / Unresolved | Unknown | Tracked as conceptual motion references only; no unverified packages installed. |
| **bradtraversy / codesandtags / reinaldosimoes / itsjwill repos** | Curated Lists | Not cloned locally (external GitHub) | External | Public GitHub | Reference Only | MIT / CC0 | Already distilled into `C:\Users\GOD\.gemini\antigravity\knowledge\design-resources\`. No need to clone. |

---

## 3. Summary of Verified Capabilities Ready for V17
1. **True 3D Asset Authoring Pipeline:** **Blender 5.3.0 (CLI)** + **`blender-web-pipeline` skill** + **`npx @gltf-transform/cli`** + **Drei `useGLTF`** is 100% available and verified.
2. **Real PBR & HDRI Pipeline:** **Poly Haven (CC0)** + **AmbientCG (CC0)** 1K WebP maps & 1K `.hdr` studio environment maps work directly with ALPHA's existing Three.js `0.187.0` + Drei `10.7.9`.
3. **Motion & Craft Discipline:** **GSAP `3.15.1` + Lenis `1.3.27` + Motion `14.14.0`** are already installed and backed by verified local skills (`gsap-scrolltrigger`, `emil-design-eng`, `scroll-craft`, `motion-pattern-library`).
4. **Verification Stack:** **Playwright `1.65.1`** + **Chrome DevTools MCP** are live and ready for visual, console, and performance regression gating.
