import * as THREE from 'three';

export type StationId =
  | 'silence'
  | 'monolith'
  | 'worlds'
  | 'exhibition'
  | 'atelier';

export type StudioViewPreset =
  | 'hero'
  | 'angle'
  | 'driver'
  | 'rear'
  | 'cutaway';

export const STATIONS = [
  { id: 'silence', code: '01', label: 'Intro', start: 0, end: 0.16, rest: 0.0 },
  { id: 'monolith', code: '02', label: 'Flagship', start: 0.16, end: 0.3, rest: 0.22 },
  { id: 'worlds', code: '03', label: 'Worlds', start: 0.3, end: 0.62, rest: 0.34 },
  { id: 'exhibition', code: '04', label: 'Collection', start: 0.62, end: 0.84, rest: 0.62 },
  { id: 'atelier', code: '05', label: 'Studio', start: 0.84, end: 1.0, rest: 0.905 },
] as const;

export interface CameraPose {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  roll?: number;
}

export const EXHIBITION_START = 0.62;
export const EXHIBITION_END = 0.84;
export const EXHIBITION_SPAN = EXHIBITION_END - EXHIBITION_START;
export const EXHIBITION_CENTER = new THREE.Vector3(0, 0, -52);
export const EXHIBITION_PLINTH_RADIUS = 7.2;

export const WORLDS_START = 0.3;
export const WORLDS_END = 0.62;
export const WORLDS_SPAN = WORLDS_END - WORLDS_START;

function smootherstep(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Continuous progress-to-product coordinate [0..7] inside Sound Plaza.
 */
export function exhibitProgressAt(p: number): number {
  const clamped = Math.max(EXHIBITION_START, Math.min(EXHIBITION_END, p));
  return ((clamped - EXHIBITION_START) / EXHIBITION_SPAN) * 7;
}

export function progressForExhibit(index: number): number {
  const idx = Math.max(0, Math.min(7, index));
  return EXHIBITION_START + (idx / 7) * EXHIBITION_SPAN;
}

export function exhibitIndexAt(p: number): number {
  return Math.min(7, Math.max(0, Math.round(exhibitProgressAt(p))));
}

export function orbitPose(
  p: number,
  isMobile = false
): { pos: THREE.Vector3; target: THREE.Vector3; fov: number } {
  const Rc = isMobile ? 14.4 : 12.6;
  const Rp = EXHIBITION_PLINTH_RADIUS;
  const theta0 = Math.PI / 2;
  const s = exhibitProgressAt(p);
  const i = Math.min(6, Math.max(0, Math.floor(s)));
  const e = i + smootherstep(s - i);
  const theta = theta0 + e * ((2 * Math.PI) / 8);

  const pos = new THREE.Vector3(
    EXHIBITION_CENTER.x + Rc * Math.cos(theta),
    isMobile ? 2.55 : 2.95,
    EXHIBITION_CENTER.z + Rc * Math.sin(theta)
  );
  const target = new THREE.Vector3(
    EXHIBITION_CENTER.x + (isMobile ? Rp * 0.94 : Rp) * Math.cos(theta),
    isMobile ? 1.05 : 1.5,
    EXHIBITION_CENTER.z + (isMobile ? Rp * 0.94 : Rp) * Math.sin(theta)
  );
  return { pos, target, fov: isMobile ? 43 : 35 };
}

interface Keyframe {
  p: number;
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  roll?: number;
}

const kPlazaStart = orbitPose(EXHIBITION_START);
const kPlazaEnd = orbitPose(EXHIBITION_END);

const KEYFRAMES: Keyframe[] = [
  // ACT 01: Homepage Sanctuary — Flagship Monolith 01 framed centrally with generous architectural breathing room
  { p: 0.0, pos: [0, 2.38, 16.4], target: [0, 2.42, 0], fov: 34, roll: 0 },
  { p: 0.075, pos: [0.25, 2.34, 12.6], target: [0, 2.42, 0], fov: 35, roll: -0.012 },
  // Unfolding glide into sculptural 3/4 Flagship Monolith reveal (completely clear of all colonnade fins)
  { p: 0.14, pos: [2.4, 2.45, 9.2], target: [-0.45, 2.42, 0], fov: 35, roll: 0.012 },
  // ACT 02: Flagship Monolith 01 Showcase (clean unobstructed 3/4 silhouette; product right-of-center, copy left)
  { p: 0.22, pos: [4.65, 2.65, 6.7], target: [-1.25, 2.35, 0], fov: 34, roll: 0 },
  { p: 0.265, pos: [5.6, 2.55, 2.4], target: [0.4, 2.25, -4.0], fov: 37, roll: -0.018 },

  // Architectural transition sweep from Monolith Gallery into Coastal Overlook (World 01)
  { p: 0.298, pos: [10.4, 2.35, -16.5], target: [16.8, 1.35, -31.5], fov: 38, roll: -0.02 },

  // ACT 03 — World 01: The Explorer (Coastal Granite Overlook & Timber Camp, center [18, 0, -34])
  { p: 0.34, pos: [14.5, 1.92, -27.4], target: [18.1, 1.18, -34.0], fov: 36, roll: 0 },
  { p: 0.375, pos: [16.8, 1.98, -28.0], target: [18.5, 1.15, -34.2], fov: 36, roll: 0.014 },

  // Spatial turn into World 02: The Creator (Midnight Drafting & Vinyl Loft, center [34, 0, -42])
  { p: 0.402, pos: [26.2, 2.08, -36.2], target: [33.8, 1.32, -41.8], fov: 37, roll: 0.016 },
  { p: 0.425, pos: [29.1, 1.96, -39.0], target: [34.1, 1.28, -42.0], fov: 37, roll: -0.01 },
  { p: 0.455, pos: [29.8, 2.02, -40.2], target: [34.2, 1.24, -42.2], fov: 37, roll: 0 },

  // Spatial turn into World 03: The Social One (Twilight Rooftop Terrace, center [30, 0, -58])
  { p: 0.482, pos: [24.2, 2.38, -53.2], target: [30.0, 1.32, -58.0], fov: 39, roll: 0.018 },
  { p: 0.505, pos: [23.8, 2.92, -61.0], target: [30.2, 1.32, -57.6], fov: 39, roll: -0.014 },
  { p: 0.535, pos: [24.8, 2.65, -62.2], target: [29.4, 1.28, -58.2], fov: 39, roll: 0 },

  // Spatial turn into World 04: The Sanctuary Builder (Home Cinema Sanctuary, center [16, 0, -64])
  // Pulled slightly back & symmetrically angled so projection screen is 100% unclipped and lounge chair clears HUD
  { p: 0.562, pos: [16.6, 2.18, -70.6], target: [16.0, 1.55, -63.4], fov: 39, roll: 0.014 },
  { p: 0.585, pos: [12.3, 2.15, -70.8], target: [16.1, 1.52, -63.5], fov: 39, roll: 0 },

  // Smooth elevated approach glide into Sound Plaza
  { p: 0.608, pos: [4.2, 3.05, -42.4], target: [0.0, 1.55, -45.0], fov: 37, roll: 0 },

  // ACT 04: Sound Plaza (circular 8-product carousel 0.62..0.84 driven by orbitPose)
  {
    p: EXHIBITION_START,
    pos: [kPlazaStart.pos.x, kPlazaStart.pos.y, kPlazaStart.pos.z],
    target: [kPlazaStart.target.x, kPlazaStart.target.y, kPlazaStart.target.z],
    fov: 35,
    roll: 0,
  },
  {
    p: EXHIBITION_END,
    pos: [kPlazaEnd.pos.x, kPlazaEnd.pos.y, kPlazaEnd.pos.z],
    target: [kPlazaEnd.target.x, kPlazaEnd.target.y, kPlazaEnd.target.z],
    fov: 35,
    roll: 0,
  },

  // ACT 05: Bespoke Studio (product centered cleanly in left-center 62% of frame, Studio lab drawer on right)
  { p: 0.87, pos: [2.6, 2.25, -64.4], target: [0.85, 1.55, -72], fov: 35, roll: 0 },
  { p: 0.905, pos: [0.85, 1.98, -64.6], target: [1.08, 1.48, -72], fov: 34, roll: 0 },
  { p: 0.96, pos: [-0.85, 1.95, -64.8], target: [1.05, 1.48, -72], fov: 34, roll: 0 },
  { p: 1.0, pos: [0, 44, -14], target: [0, 0, -44], fov: 40, roll: 0 },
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

  if (p >= EXHIBITION_START && p <= EXHIBITION_END) {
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
    // Frame primary 3D subject cleanly in the upper portrait half above compact mobile HUD cards
    let pullBack = 1.26;
    if (p < 0.16) {
      out.target.y -= 0.48;
      out.pos.z += 1.6;
    } else if (p >= 0.16 && p < 0.3) {
      // Keep mobile Flagship camera cleanly inside gallery (z < 7.4, well in front of z = 8.4 arch pier)
      out.pos.x *= 0.62;
      out.pos.z = Math.min(7.1, out.pos.z);
      out.target.x *= 0.1;
      out.target.y -= 0.85;
      pullBack = 1.04;
      out.fov += 9;
    } else if (p >= 0.3 && p < 0.62) {
      out.target.y -= 0.38;
    } else if (p >= 0.84 && p <= 0.98) {
      out.pos.x = THREE.MathUtils.lerp(out.pos.x, 0.35, 0.72);
      out.pos.z = Math.max(-63.8, out.pos.z + 0.8);
      out.target.x *= 0.08;
      out.target.y -= 0.72;
    }
    _tmpVec.copy(out.pos).sub(out.target).multiplyScalar(pullBack);
    out.pos.copy(out.target).add(_tmpVec);
    out.fov += 6;
  }

  return out;
}

export function getStudioPresetPose(
  preset: StudioViewPreset,
  out: CameraPose,
  isMobile = false
): CameraPose {
  const offsetX = isMobile ? 0 : 1.05;
  const mobileY = isMobile ? -0.68 : 0;

  switch (preset) {
    case 'angle':
      out.pos.set(isMobile ? 3.8 : 4.1, 2.25, -65.8);
      out.target.set(offsetX * 0.6, 1.55 + mobileY, -72.0);
      out.fov = isMobile ? 42 : 34;
      break;
    case 'driver':
      out.pos.set(isMobile ? 0.2 : 0.45, 1.68, -68.2);
      out.target.set(offsetX * 0.42, 1.58 + mobileY * 0.45, -72.0);
      out.fov = isMobile ? 38 : 30;
      break;
    case 'rear':
      out.pos.set(isMobile ? -0.4 : -1.5, 2.1, -78.2);
      out.target.set(isMobile ? 0 : -0.6, 1.48 + mobileY * 0.6, -72.0);
      out.fov = isMobile ? 42 : 35;
      break;
    case 'cutaway':
      out.pos.set(isMobile ? 4.8 : 5.65, 2.55, -66.8);
      out.target.set(offsetX * 0.62, 1.56 + mobileY * 0.65, -72.0);
      out.fov = isMobile ? 46 : 38;
      break;
    case 'hero':
    default:
      out.pos.set(isMobile ? 0.35 : 0.85, 1.98, isMobile ? -63.4 : -64.6);
      out.target.set(offsetX, 1.48 + mobileY, -72.0);
      out.fov = isMobile ? 42 : 34;
      break;
  }
  out.roll = 0;
  return out;
}

export function getFocusPose(
  index: number,
  out: CameraPose,
  isMobile = false,
  cutaway = false
): CameraPose {
  const phi = Math.PI / 2 + index * (Math.PI / 4);
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);

  const Px = EXHIBITION_CENTER.x + EXHIBITION_PLINTH_RADIUS * cos;
  const Py = 1.32;
  const Pz = EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS * sin;

  const nx = cos;
  const nz = sin;
  const tx = sin;
  const tz = -cos;

  const dist = cutaway ? (isMobile ? 5.1 : 4.25) : isMobile ? 4.1 : 3.35;

  if (isMobile) {
    out.pos.set(Px + nx * dist, Py + 1.55, Pz + nz * dist);
    out.target.set(Px, Py + 0.12, Pz);
    out.fov = cutaway ? 44 : 40;
  } else {
    const sideShift = cutaway ? 1.15 : 0.92;
    out.pos.set(
      Px + nx * dist + tx * (cutaway ? 1.05 : 0.35),
      Py + (cutaway ? 1.5 : 1.35),
      Pz + nz * dist + tz * (cutaway ? 1.05 : 0.35)
    );
    out.target.set(Px + tx * sideShift, Py + 0.58, Pz + tz * sideShift);
    out.fov = cutaway ? 38 : 34;
  }
  out.roll = 0;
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

/**
 * Returns 0..3 for the four human environments inside station 'worlds' (p in 0.30..0.62).
 */
export function worldPhaseAt(p: number): number {
  const clamped = Math.max(WORLDS_START, Math.min(WORLDS_END - 0.0001, p));
  const norm = (clamped - WORLDS_START) / WORLDS_SPAN;
  return Math.min(3, Math.max(0, Math.floor(norm * 4)));
}

export function progressForWorldPhase(phaseIdx: number): number {
  const idx = Math.min(3, Math.max(0, phaseIdx));
  const stops = [0.34, 0.425, 0.505, 0.585];
  return stops[idx] ?? 0.34;
}

export function scrollYFor(p: number): number {
  const journey = document.getElementById('journey');
  if (!journey) return 0;
  const rect = journey.getBoundingClientRect();
  const journeyTop = rect.top + window.scrollY;
  const maxScroll = Math.max(1, journey.offsetHeight - window.innerHeight);
  return journeyTop + Math.max(0, Math.min(1, p)) * maxScroll;
}
