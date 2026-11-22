import * as THREE from 'three';
import type { StationId } from './journey';
import { getInitialQualityTier, QualityTier } from './quality';

const initialMobile =
  typeof window !== 'undefined' ? window.innerWidth < 768 : false;

export const world = {
  progress: 0,
  station: 'silence' as StationId,
  quality: getInitialQualityTier(initialMobile) as QualityTier,
  reduced: false,
  isMobile: initialMobile,
  focus: {
    active: false,
    index: -1,
    blend: 0,
  },
  audio: {
    enabled: false,
    level: 0,
    bass: 0,
    mid: 0,
    treble: 0,
    kickAge: 1,
  },
  field: {
    srcB: new THREE.Vector2(8, -30),
    pan: 0,
  },
  explosionOverride: null as number | null,
  frequency: 2.4,
  debug: {
    fps: 60,
    calls: 0,
    triangles: 0,
  },
};
