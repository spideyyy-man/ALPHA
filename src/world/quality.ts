export type QualityTier = 'high' | 'medium' | 'low';

export interface QualityPreset {
  dpr: number;
  wedgesStep: number;
  dust: number;
  terrainSegments: number;
  reflector: boolean;
}

export const QUALITY_PRESETS: Record<QualityTier, QualityPreset> = {
  high: {
    dpr: 1.5,
    wedgesStep: 0.75,
    dust: 3000,
    terrainSegments: 144,
    reflector: true,
  },
  medium: {
    dpr: 1.25,
    wedgesStep: 0.85,
    dust: 1800,
    terrainSegments: 112,
    reflector: false,
  },
  low: {
    dpr: 0.75,
    wedgesStep: 1.25,
    dust: 600,
    terrainSegments: 48,
    reflector: false,
  },
};

function isSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl') ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const renderer = String(
        gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || ''
      );
      if (/SwiftShader|Software|llvmpipe| Basic Render/i.test(renderer)) {
        return true;
      }
    }
  } catch {
    return true;
  }
  return false;
}

export function getInitialQualityTier(isMobile: boolean): QualityTier {
  if (isSoftwareWebGL()) {
    return 'low';
  }
  if (typeof navigator !== 'undefined') {
    const cores = navigator.hardwareConcurrency ?? 8;
    if (isMobile || cores <= 4) {
      return 'medium';
    }
  }
  return isMobile ? 'medium' : 'high';
}

export function stepQualityDown(current: QualityTier): QualityTier {
  if (current === 'high') return 'medium';
  if (current === 'medium') return 'low';
  return 'low';
}

export function stepQualityUp(
  current: QualityTier,
  maxTier: QualityTier
): QualityTier {
  if (current === maxTier) return current;
  if (current === 'low' && maxTier !== 'low') return 'medium';
  if (current === 'medium' && maxTier === 'high') return 'high';
  return current;
}
