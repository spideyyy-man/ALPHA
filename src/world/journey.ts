import * as THREE from 'three';

export type StationId =
  | 'silence'
  | 'monolith'
  | 'inside'
  | 'field'
  | 'worlds'
  | 'exhibition'
  | 'atelier';

export const STATIONS = [
  { id: 'silence', code: '', label: 'Intro', start: 0, end: 0.18, rest: 0.02 },
  { id: 'monolith', code: '', label: 'Flagship', start: 0.18, end: 0.26, rest: 0.22 },
  { id: 'inside', code: '', label: 'Anatomy', start: 0.26, end: 0.46, rest: 0.275 },
  { id: 'field', code: '', label: 'Soundstage', start: 0.46, end: 0.53, rest: 0.495 },
  { id: 'worlds', code: '', label: 'Worlds', start: 0.53, end: 0.77, rest: 0.56 },
  { id: 'exhibition', code: '', label: 'Collection', start: 0.77, end: 0.9, rest: 0.77 },
  { id: 'atelier', code: '', label: 'Studio', start: 0.9, end: 1.0, rest: 0.945 },
] as const;

export interface CameraPose {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  roll?: number;
}

export const EXHIBITION_CENTER = new THREE.Vector3(0, 0, -52);
export const EXHIBITION_PLINTH_RADIUS = 7;

function smootherstep(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function orbitPose(
  p: number,
  isMobile = false
): { pos: THREE.Vector3; target: THREE.Vector3; fov: number } {
  const Rc = isMobile ? 14.5 : 12.5;
  const Rp = EXHIBITION_PLINTH_RADIUS;
  const theta0 = Math.PI / 2;
  const s = ((p - 0.77) / 0.13) * 7;
  const i = Math.min(6, Math.max(0, Math.floor(s)));
  const e = i + smootherstep(s - i);
  const theta = theta0 + e * ((2 * Math.PI) / 8);

  const pos = new THREE.Vector3(
    EXHIBITION_CENTER.x + Rc * Math.cos(theta),
    isMobile ? 2.65 : 3.0,
    EXHIBITION_CENTER.z + Rc * Math.sin(theta)
  );
  const target = new THREE.Vector3(
    EXHIBITION_CENTER.x + (isMobile ? Rp * 0.94 : Rp) * Math.cos(theta),
    isMobile ? 0.92 : 1.4,
    EXHIBITION_CENTER.z + (isMobile ? Rp * 0.94 : Rp) * Math.sin(theta)
  );
  return { pos, target, fov: isMobile ? 44 : 36 };
}

interface Keyframe {
  p: number;
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  roll?: number;
}

const k9 = orbitPose(0.77);
const k10 = orbitPose(0.9);

const KEYFRAMES: Keyframe[] = [
  // Phase 01 A: Perception (parallax weave past foreground slate fin into mirror arch)
  { p: 0.0, pos: [0, 1.9, 41], target: [0, 2.2, 0], fov: 36, roll: 0 },
  { p: 0.045, pos: [-0.95, 1.82, 33.5], target: [0.35, 2.05, 12], fov: 38, roll: -0.02 },
  // Phase 01 B: Unfolding (kinetic roof louvers & hinged vaults reveal courtyard)
  { p: 0.095, pos: [0.6, 2.15, 25.0], target: [0, 2.25, 0], fov: 40, roll: 0.025 },
  // Phase 01 C: Ripple Effect (domino louver wave & bay light cascade into Monolith Hall)
  { p: 0.145, pos: [0, 2.12, 16.5], target: [0, 2.28, 0], fov: 39, roll: 0 },
  { p: 0.185, pos: [3.2, 2.28, 11.2], target: [0, 2.3, 0], fov: 36, roll: 0 },
  // Monolith Flagship Reveal
  { p: 0.22, pos: [6.4, 2.95, 7.2], target: [-1.5, 2.2, 0], fov: 36, roll: 0 },
  // Five-Part Breakdown Orbital Arc
  { p: 0.26, pos: [7.2, 3.2, 8.6], target: [-1.45, 2.35, 0.15], fov: 42, roll: 0 },
  { p: 0.34, pos: [9.2, 3.45, 6.4], target: [-1.45, 2.4, 0.1], fov: 44, roll: -0.02 },
  { p: 0.41, pos: [6.2, 2.8, 2.8], target: [-0.85, 2.25, -0.8], fov: 44, roll: 0.02 },
  // Going Inside Core Dive -> Stereo Field Low Skim & Pullback
  { p: 0.45, pos: [1.1, 2.15, -4.5], target: [0, 2.05, -20], fov: 47, roll: 0.03 },
  { p: 0.495, pos: [-0.6, 2.7, -18.5], target: [0.8, 0.85, -33], fov: 44, roll: -0.025 },
  { p: 0.525, pos: [6.2, 3.6, -24.5], target: [16.5, 1.15, -33], fov: 41, roll: 0.02 },
  // Phase 02 World 01: The Explorer (1st-person rock/eave weave -> 2nd-person camp bench)
  { p: 0.545, pos: [12.4, 1.95, -29.2], target: [18.0, 1.1, -34.0], fov: 39, roll: -0.025 },
  { p: 0.565, pos: [15.2, 1.85, -28.8], target: [18.1, 1.05, -34.0], fov: 37, roll: 0 },
  // Phase 02 World 02: The Creator (doorway parallax -> intimate desk/turntable encounter)
  { p: 0.605, pos: [26.6, 2.1, -36.8], target: [34.0, 1.3, -42.0], fov: 38, roll: 0.02 },
  { p: 0.63, pos: [29.4, 1.95, -39.2], target: [34.1, 1.25, -42.0], fov: 38, roll: -0.015 },
  // Phase 02 World 03: The Social One (pergola ascent -> 360° orbit behind fire-bowl toward skyline)
  { p: 0.665, pos: [23.6, 2.35, -54.0], target: [30.0, 1.25, -58.0], fov: 42, roll: 0.025 },
  { p: 0.69, pos: [24.2, 3.15, -60.8], target: [30.1, 1.35, -57.6], fov: 42, roll: -0.02 },
  // Phase 02 World 04: The Sanctuary Builder (entry lamp weave -> cinema room reveal -> Sound Plaza)
  { p: 0.72, pos: [19.8, 2.05, -69.0], target: [16.0, 1.3, -64.0], fov: 40, roll: 0.02 },
  { p: 0.745, pos: [12.4, 2.15, -69.2], target: [16.0, 1.25, -64.0], fov: 40, roll: 0 },
  { p: 0.76, pos: [3.2, 2.85, -42.5], target: [0.0, 1.5, -45.2], fov: 38, roll: 0 },
  {
    p: 0.77,
    pos: [k9.pos.x, k9.pos.y, k9.pos.z],
    target: [k9.target.x, k9.target.y, k9.target.z],
    fov: 36,
    roll: 0,
  },
  {
    p: 0.9,
    pos: [k10.pos.x, k10.pos.y, k10.pos.z],
    target: [k10.target.x, k10.target.y, k10.target.z],
    fov: 36,
    roll: 0,
  },
  { p: 0.92, pos: [3.2, 2.4, -65], target: [0, 1.6, -72], fov: 36, roll: 0 },
  { p: 0.96, pos: [-1.8, 2.1, -65.4], target: [1.2, 1.5, -72], fov: 36, roll: 0 },
  { p: 1.0, pos: [0, 46, -12], target: [0, 0, -42], fov: 40, roll: 0 },
];

const posCurve = new THREE.CatmullRomCurve3(
  KEYFRAMES.map((k) => new THREE.Vector3(...k.pos)),
  false,
  'centripetal'
);

const targetCurve = new THREE.CatmullRomCurve3(
  KEYFRAMES.map((k) => new THREE.Vector3(...k.target)),
  false,
  'centripetal'
);

const _tmpVec = new THREE.Vector3();

export function getCameraPose(
  rawP: number,
  out: CameraPose,
  isMobile = false
): CameraPose {
  const p = Math.max(0, Math.min(1, rawP));

  if (p >= 0.77 && p <= 0.9) {
    const orbit = orbitPose(p, isMobile);
    out.pos.copy(orbit.pos);
    out.target.copy(orbit.target);
    out.fov = orbit.fov;
    out.roll = 0;
    return out;
  }

  const n = KEYFRAMES.length;
  let seg = 0;
  for (let i = 0; i < n - 1; i++) {
    if (p >= KEYFRAMES[i].p && p <= KEYFRAMES[i + 1].p) {
      seg = i;
      break;
    }
    if (p > KEYFRAMES[i + 1].p) {
      seg = i + 1;
    }
  }
  seg = Math.min(n - 2, seg);

  const k0 = KEYFRAMES[seg];
  const k1 = KEYFRAMES[seg + 1];
  const span = Math.max(1e-5, k1.p - k0.p);
  const alpha = Math.max(0, Math.min(1, (p - k0.p) / span));
  const u = (seg + alpha) / (n - 1);

  posCurve.getPoint(u, out.pos);
  targetCurve.getPoint(u, out.target);
  out.fov = THREE.MathUtils.lerp(k0.fov, k1.fov, alpha);
  out.roll = isMobile ? 0 : THREE.MathUtils.lerp(k0.roll ?? 0, k1.roll ?? 0, alpha);

  if (isMobile) {
    // Center product compositionally in upper portrait half above bottom mobile cards
    if (p >= 0.17 && p < 0.44) {
      out.target.x *= 0.18;
      out.target.y -= 0.55;
    } else if (p >= 0.53 && p < 0.77) {
      out.target.y -= 0.42;
    } else if (p >= 0.9 && p <= 0.98) {
      // Shift mobile Studio camera slightly forward & toward center so speaker drivers sit 3/4 front-facing above bottom drawer
      out.pos.x = THREE.MathUtils.lerp(out.pos.x, 1.35, 0.55);
      out.pos.z = Math.max(-64.2, out.pos.z + 0.6);
      out.target.x *= 0.08;
      out.target.y -= 0.62;
    }
    _tmpVec.copy(out.pos).sub(out.target).multiplyScalar(1.32);
    out.pos.copy(out.target).add(_tmpVec);
    out.fov += 6;
  }

  return out;
}

export function getFocusPose(
  index: number,
  out: CameraPose,
  isMobile = false
): CameraPose {
  const phi = Math.PI / 2 + index * (Math.PI / 4);
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);

  // Plinth top center
  const Px = EXHIBITION_CENTER.x + EXHIBITION_PLINTH_RADIUS * cos;
  const Py = 1.1;
  const Pz = EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS * sin;

  // Outward normal n and right-hand tangent t = (-n) x up
  const nx = cos;
  const nz = sin;
  const tx = sin;
  const tz = -cos;

  if (isMobile) {
    out.pos.set(Px + nx * 4.2, Py + 1.8, Pz + nz * 4.2);
    out.target.set(Px, Py + 0.2, Pz);
    out.fov = 42;
  } else {
    out.pos.set(Px + nx * 3.4, Py + 1.5, Pz + nz * 3.4);
    out.target.set(Px + tx * 0.9, Py + 0.9, Pz + tz * 0.9);
    out.fov = 36;
  }
  return out;
}

export function stationAt(p: number): StationId {
  for (let i = 0; i < STATIONS.length; i++) {
    const st = STATIONS[i];
    if (p < st.end || i === STATIONS.length - 1) {
      return st.id;
    }
  }
  return 'silence';
}

export function local(p: number, id: StationId): number {
  const st = STATIONS.find((s) => s.id === id);
  if (!st) return 0;
  return Math.max(0, Math.min(1, (p - st.start) / (st.end - st.start)));
}

export function exhibitIndexAt(p: number): number {
  const clamped = Math.max(0.77, Math.min(0.9, p));
  const s = ((clamped - 0.77) / 0.13) * 7;
  return Math.min(7, Math.max(0, Math.round(s)));
}

/**
 * Returns 0..3 for the four Phase 02 human environments inside station 'worlds' (p in 0.53..0.77).
 */
export function worldPhaseAt(p: number): number {
  const clamped = Math.max(0.53, Math.min(0.7699, p));
  const norm = (clamped - 0.53) / 0.24;
  return Math.min(3, Math.max(0, Math.floor(norm * 4)));
}

export function progressForWorldPhase(phaseIdx: number): number {
  const idx = Math.min(3, Math.max(0, phaseIdx));
  return 0.56 + idx * 0.06;
}

/**
 * Returns 0..4 for the five sequential scroll breakdown phases inside station 'inside' (p in 0.26..0.41).
 */
export function breakdownPhaseAt(p: number): number {
  const clamped = Math.max(0.26, Math.min(0.4099, p));
  const norm = (clamped - 0.26) / 0.15;
  return Math.min(4, Math.max(0, Math.floor(norm * 5)));
}

export function progressForBreakdownPhase(phaseIdx: number): number {
  const idx = Math.min(4, Math.max(0, phaseIdx));
  return 0.275 + idx * 0.03;
}

export function scrollYFor(p: number): number {
  const journey = document.getElementById('journey');
  if (!journey) return 0;
  const rect = journey.getBoundingClientRect();
  const journeyTop = rect.top + window.scrollY;
  const maxScroll = Math.max(1, journey.offsetHeight - window.innerHeight);
  return journeyTop + Math.max(0, Math.min(1, p)) * maxScroll;
}
