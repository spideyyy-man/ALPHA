import type { StationId, StudioViewPreset } from './journey';
import { getInitialQualityTier, QualityTier } from './quality';

const initialMobile =
  typeof window !== 'undefined' ? window.innerWidth < 768 : false;

export const world = {
  progress: 0,
  scrollVelocity: 0,
  station: 'silence' as StationId,
  quality: getInitialQualityTier(initialMobile) as QualityTier,
  reduced: false,
  isMobile: initialMobile,
  focus: {
    active: false,
    index: -1,
    blend: 0,
    cutaway: false,
  },
  flagship: {
    hoveredId: null as string | null,
    inspectedId: null as string | null,
    blend: 0,
  },
  exhibition: {
    activeCoord: 0,
    hoveredIdx: -1,
  },
  studio: {
    view: 'hero' as StudioViewPreset,
    finishRingColor: '#f2a33a',
  },
  audio: {
    enabled: false,
    level: 0,
    bass: 0,
    mid: 0,
    treble: 0,
    kickAge: 1,
  },
  frequency: 2.4,
  debug: {
    fps: 60,
    calls: 0,
    triangles: 0,
  },
};
