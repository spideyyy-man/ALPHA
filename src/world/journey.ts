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
    3.0,
    EXHIBITION_CENTER.z + Rc * Math.sin(theta)
  );
  const target = new THREE.Vector3(
    EXHIBITION_CENTER.x + Rp * Math.cos(theta),
    1.4,
    EXHIBITION_CENTER.z + Rp * Math.sin(theta)
  );
  return { pos, target, fov: isMobile ? 42 : 36 };
}

interface Keyframe {
  p: number;
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
}

const k9 = orbitPose(0.77);
const k10 = orbitPose(0.9);

const KEYFRAMES: Keyframe[] = [
  { p: 0.0, pos: [0, 1.9, 41], target: [0, 2.2, 0], fov: 36 },
  { p: 0.07, pos: [0, 1.95, 31], target: [0, 2.1, 0], fov: 37 },
  { p: 0.13, pos: [0, 2.05, 20.5], target: [0, 2.25, 0], fov: 38 },
  { p: 0.18, pos: [3.2, 2.25, 11.2], target: [0, 2.3, 0], fov: 36 },
  { p: 0.22, pos: [6.4, 2.95, 7.2], target: [-1.5, 2.2, 0], fov: 36 },
  { p: 0.26, pos: [7.2, 3.2, 8.6], target: [-1.25, 2.35, 0.15], fov: 42 },
  { p: 0.34, pos: [9.0, 3.45, 6.2], target: [-1.15, 2.4, 0.1], fov: 44 },
  { p: 0.41, pos: [6.2, 2.8, 2.8], target: [-0.65, 2.25, -0.8], fov: 44 },
  { p: 0.45, pos: [1.6, 2.3, -3.5], target: [0, 2.0, -18], fov: 45 },
  { p: 0.495, pos: [0, 4.1, -16], target: [0, 0.75, -33], fov: 43 },
  // Phase 02 World 01: The Explorer (Coastal Trail Overlook)
  { p: 0.555, pos: [14.8, 2.35, -27.8], target: [18.0, 0.95, -34.0], fov: 38 },
  // Phase 02 World 02: The Creator (Midnight Listening & Drafting Loft)
  { p: 0.62, pos: [28.3, 2.25, -39.2], target: [34.0, 1.25, -42.0], fov: 40 },
  // Phase 02 World 03: The Social One (Twilight Rooftop Terrace)
  { p: 0.68, pos: [23.8, 3.05, -56.4], target: [30.0, 1.25, -58.0], fov: 42 },
  // Phase 02 World 04: The Sanctuary Builder (Home Cinema Sanctuary)
  { p: 0.735, pos: [12.4, 2.15, -69.2], target: [16.0, 1.25, -64.0], fov: 40 },
  {
    p: 0.77,
    pos: [k9.pos.x, k9.pos.y, k9.pos.z],
    target: [k9.target.x, k9.target.y, k9.target.z],
    fov: 36,
  },
  {
    p: 0.9,
    pos: [k10.pos.x, k10.pos.y, k10.pos.z],
    target: [k10.target.x, k10.target.y, k10.target.z],
    fov: 36,
  },
  { p: 0.92, pos: [3.2, 2.4, -65], target: [0, 1.6, -72], fov: 36 },
  { p: 0.96, pos: [-1.8, 2.1, -65.4], target: [1.2, 1.5, -72], fov: 36 },
  { p: 1.0, pos: [0, 46, -12], target: [0, 0, -42], fov: 40 },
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

  if (isMobile) {
    // Center product compositionally in upper portrait half above bottom mobile cards
    if (p >= 0.17 && p < 0.44) {
      out.target.x *= 0.18;
      out.target.y -= 0.55;
    } else if (p >= 0.9 && p <= 0.98) {
      out.target.x *= 0.12;
      out.target.y -= 0.45;
    }
    _tmpVec.copy(out.pos).sub(out.target).multiplyScalar(1.35);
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
