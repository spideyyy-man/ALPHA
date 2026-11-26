# ALPHA V17 — Camera, Motion & Card Pattern Evaluation

> **Architecture Rule:** Preserve ALPHA's unified motion stack (`GSAP 3.15.1` + `ScrollTrigger` + `Lenis 1.3.27` + `Motion 14.14.0` + `R3F useFrame`). Do **not** install competing animation engines or second scroll controllers.

---

## 1. Motion & Camera Techniques Audit

| Technique | Visual Purpose in ALPHA | Current Stack Support | Cost / Risk | Verdict & Exact Application |
|---|---|---|---|---|
| **Scroll-driven camera dolly & target interpolation** | Continuous first-person architectural walk through the 5 acts. | Native (`journey.ts` + `CameraDirector.tsx` quaternion slerp + Lenis/GSAP sync) | Low (CPU math) | **KEEP & REFINE:** Smooth out bay-to-bay camera arcs in Flagship and ensure zero sudden yaw snaps when entering Worlds. |
| **Controlled zoom / FOV breathing** | Subtle focal-length compression (`34° → 30°`) during macro product inspection. | Native (`CameraDirector.tsx`) | Negligible | **ADOPT:** Narrow FOV slightly during `DRIVER MACRO` and Flagship bay inspection for flattering studio tele-lens proportions (less box distortion). |
| **360° Product Inspection & Orbit** | Tactile user-controlled rotation in `ProductFocusPanel` and `Atelier` Studio. | Native (`dragRotationRef` + pointer capture) | Low | **UPGRADE:** Add velocity inertia/damping on pointer release (per `emil-design-eng` spring/momentum rules), pointer capture, and multi-touch protection so rotation feels heavy and machined. |
| **Macro Product Inspection** | Close-up appreciation of CNC chamfers, perforated grille, and woofer surround. | Native (`STUDIO_VIEW_PRESETS`) | Low | **UPGRADE:** Only shines once Blender `.glb` hardware geometry + 1K PBR normal/roughness maps replace flat primitives. |
| **Exploded Views / Cutaway** | Proves acoustic engineering (force-cancelling radiators, waveguide, core). | Native (`TransducerModel.tsx` `getExplosion`) | Low | **KEEP & REFINE:** Trigger smoothly via Studio `CUTAWAY` and Focus modal; add subtle spring-damped separation. |
| **Kinetic Typography & Line-by-Line Reveals** | Editorial poise for act headlines and *"Three expressions. One pursuit of sound."* | Native (`KineticText.tsx` + CSS `clip-path`) | Low (GPU compositor) | **REFINE:** Replace heavy per-character 3D transforms where unnecessary with crisp `clip-path: inset(0 0 100% 0)` line wipes (`emil-design-eng`) and remove repetitive `01 / 08` counters (`scroll-craft`). |
| **Pinned Headings / Asymmetric Editorial Anchors** | Keeps text readable in negative space without colliding with 3D hardware. | Native (`ScrollTrigger` + viewport CSS) | Low | **UPGRADE:** Reposition Flagship Trio (`u = 0.84`) and Worlds cards so they NEVER overlap the flanking speaker bays or primary hero silhouette. |
| **Magnetic Buttons & Press Feedback** | Tactile physical response on primary CTAs and finish swatches. | Native (`MagneticButton.tsx` + CSS) | Negligible | **UPGRADE:** Enforce `emil-design-eng` standards: `scale(0.97)` on `:active`, `transition: transform 160ms var(--ease-out)`, and `@media (hover: hover) and (pointer: fine)` gating so touch devices never get stuck hover states. |
| **Interruptible UI Transitions (`< 300ms`)** | Drawers, finish switches, tab switches, and modals feel instant and luxury-grade. | Native (`Motion 14.14.0` + CSS transitions) | Negligible | **ADOPT:** Never animate from `scale(0)` (use `scale(0.95)` + `opacity: 0`), make exit faster than enter (`200ms` exit vs `250ms` enter), never animate keyboard-initiated shortcuts. |
| **Controlled Depth of Field / Motion Blur** | Cinematic focus separation during fast transitions. | Requires `@react-three/postprocessing` | **High GPU cost** (mobile & headless Chromium bottleneck) | **REJECT (for now):** Do not add heavy post-processing passes that degrade frame rate or mask weak geometry. Achieve depth through real architectural foreground/midground/background staging, lighting falloff, and fog. |
| **Horizontal Fake-Scroll (`containerAnimation`)** | Horizontal browsing of catalog items. | Native (`ScrollTrigger`) | Medium | **REJECT for main spine:** Sound Plaza already uses a true 3D spatial rotary carousel (`Exhibition.tsx`), which is far more cohesive than hijacking vertical scroll into a flat horizontal DOM strip. |

---

## 2. Evaluation of the 18 Collected Card Animation Patterns

Per `motion-pattern-library`, each pattern is evaluated strictly for **Sound Plaza product carousel**, **Collection Directory**, **Studio finish/product selector**, and **Product Spec sheets** — never applied decoratively.

| Card Pattern | Evaluation for ALPHA | Verdict | Exact Application (if selected) |
|---|---|---|---|
| **Lens Arc** | Curved focal arc where the centered item is crisp/dominant and flanking items recede naturally in perspective and scale. | **ADOPT (Primary 3D Motif)** | **Sound Plaza (`Exhibition.tsx`)** 5-product rotary stage: center product at eye-level dominant scale, 2 left + 2 right neighbors receding along a refined architectural arc with smooth spring/lerp transitions. |
| **Lens Strip** | Clean horizontal thumbnail/dot strip with subtle magnification on the active/hovered item. | **ADOPT (UI Control)** | **Sound Plaza bottom carousel selector** and **Flagship 3-product switcher** (`Monolith 01` / `Reference Duo` / `Arc Cinema Bar`) for effortless click/keyboard selection. |
| **Spotlight Grid** | Dark-luxury grid where a soft radial highlight follows the pointer across subtle 1px hairline cells. | **ADOPT (Directory / Specs)** | **`CollectionIndex.tsx`** (8-system directory modal) and **Ownership / Specs grid**—fits ALPHA's dark architectural palette cleanly. |
| **Accordion** | Smooth height + opacity disclosure for dense technical specifications. | **ADOPT (Specs Drawer)** | **`ProductFocusPanel.tsx`** technical specs & acoustic telemetry accordion—keeps the 3D viewport unobstructed until the user requests depth. |
| **Breathing Deck / Subtle Lift** | Minimal resting elevation (`translateY(-2px)` + crisp hairline border) on hover/focus. | **ADOPT (Studio Swatches)** | **Atelier finish & grille swatches**—tactile without jitter. |
| **Peacock Fan, Page Peel, Swipe Stack, Riffle Deck, Runway, Lens Column, Tide, Double Helix, Domino Flip, Rolodex, Drum, Lens Bloom, Lens Diagonal** | Playful, novelty, or heavy 3D-DOM card gimmicks. | **REJECT** | Distracts from real 3D WebGL hardware; creates visual competition between DOM cards and the physical 3D scene; risks accessibility/reduced-motion fatigue. |

---

## 3. Non-Negotiable Motion Standards (from `emil-design-eng` + `scroll-craft` + `gsap-scrolltrigger`)

1. **Zero `transition: all`**: Explicitly specify `transform`, `opacity`, or `clip-path`.
2. **Custom Curves**: Use `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for entrances/UI and `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` for on-screen movement. Never use `ease-in` on interactive UI.
3. **Scroll Craft Anti-Template Rules**:
   - Remove repetitive `01 / 08` section counters and `"SCROLL TO ENTER ↓"` nudges where the composition already invites exploration.
   - Ensure one unmistakable **emotional peak** (Flagship 3-Product Architectural Reveal → Master Trio) with quiet breathing room before it.
4. **Reduced Motion (`prefers-reduced-motion: reduce`)**: Keep opacity/color state cues, disable Lenis inertia and 3D camera sway, and present calm, readable static compositions at every station.
