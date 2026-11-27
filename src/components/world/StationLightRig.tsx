import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../world/state';
import { PALETTE } from '../../world/palette';
import {
  EXHIBITION_CENTER,
  EXHIBITION_PLINTH_RADIUS,
  EXHIBITION_START,
  EXHIBITION_END,
  exhibitProgressAt,
  flagshipLocalProgress,
} from '../../world/journey';

interface LightState {
  spotPos: [number, number, number];
  spotTarget: [number, number, number];
  spotColor: string;
  spotIntensity: number;
  p1Pos: [number, number, number];
  p1Color: string;
  p1Intensity: number;
  p2Pos: [number, number, number];
  p2Color: string;
  p2Intensity: number;
  p3Pos: [number, number, number];
  p3Color: string;
  p3Intensity: number;
}

const RIG_PRESETS: Record<string, LightState> = {
  silence: {
    spotPos: [0, 8.6, 5.4],
    spotTarget: [0, 2.35, 0],
    spotColor: '#fff6ea',
    spotIntensity: 105,
    p1Pos: [0, 2.9, 5.6],
    p1Color: '#fff5e4',
    p1Intensity: 28,
    p2Pos: [-4.8, 3.6, 2.2],
    p2Color: PALETTE.cobalt,
    p2Intensity: 22,
    p3Pos: [4.8, 3.6, 2.2],
    p3Color: PALETTE.sodium,
    p3Intensity: 22,
  },
  monolith: {
    spotPos: [0, 9.0, 4.8],
    spotTarget: [0, 2.25, -0.4],
    spotColor: '#fff6ea',
    spotIntensity: 118,
    p1Pos: [-4.6, 3.8, 1.4],
    p1Color: '#ffe0bc',
    p1Intensity: 34,
    p2Pos: [4.85, 3.6, 1.4],
    p2Color: '#d8e6ff',
    p2Intensity: 32,
    p3Pos: [0, 2.7, 5.2],
    p3Color: '#fff5e4',
    p3Intensity: 26,
  },
  // World 01 — Explorer at [18, 0, -34], camera around [14.2..16.5, 2.0, -27.5]
  explorer: {
    spotPos: [16.2, 8.2, -28.8],
    spotTarget: [18.2, 1.15, -34.0],
    spotColor: '#b8cff2',
    spotIntensity: 88,
    p1Pos: [16.8, 2.3, -31.8],
    p1Color: '#ffc882',
    p1Intensity: 32,
    p2Pos: [14.6, 4.8, -35.8],
    p2Color: '#6f97db',
    p2Intensity: 24,
    p3Pos: [21.2, 3.4, -32.2],
    p3Color: '#d6e2f5',
    p3Intensity: 20,
  },
  // World 02 — Creator at [34, 0, -42], camera around [29.5, 2.0, -39.8]
  creator: {
    spotPos: [31.2, 7.4, -39.2],
    spotTarget: [34.1, 1.28, -42.0],
    spotColor: '#fff1dc',
    spotIntensity: 92,
    p1Pos: [32.4, 2.6, -40.4],
    p1Color: '#ffbe6e',
    p1Intensity: 34,
    p2Pos: [30.2, 4.2, -43.8],
    p2Color: '#7ca2de',
    p2Intensity: 20,
    p3Pos: [35.8, 3.6, -40.2],
    p3Color: PALETTE.bone,
    p3Intensity: 22,
  },
  // World 03 — Social One at [30, 0, -58], camera around [24.3, 2.8, -61.6]
  social: {
    spotPos: [26.8, 7.8, -60.2],
    spotTarget: [30.0, 1.28, -58.0],
    spotColor: '#dce8ff',
    spotIntensity: 88,
    p1Pos: [28.6, 1.9, -58.6],
    p1Color: '#ff9b48',
    p1Intensity: 38,
    p2Pos: [25.6, 4.6, -56.2],
    p2Color: PALETTE.cobalt,
    p2Intensity: 24,
    p3Pos: [32.4, 3.8, -60.4],
    p3Color: '#ffc175',
    p3Intensity: 22,
  },
  // World 04 — Sanctuary at [16, 0, -64], camera around [14.5, 2.16, -70.7]
  sanctuary: {
    spotPos: [15.4, 7.0, -68.4],
    spotTarget: [16.0, 1.45, -63.6],
    spotColor: '#ffebd2',
    spotIntensity: 90,
    p1Pos: [16.0, 3.4, -66.8],
    p1Color: '#b4cdf0',
    p1Intensity: 28,
    p2Pos: [12.8, 2.8, -65.2],
    p2Color: '#ffbe6e',
    p2Intensity: 26,
    p3Pos: [19.2, 3.2, -65.2],
    p3Color: '#e2cfb8',
    p3Intensity: 22,
  },
  // Sound Plaza fallback preset (dynamically overridden per activePhi in useFrame)
  exhibition: {
    spotPos: [EXHIBITION_CENTER.x, 8.6, EXHIBITION_CENTER.z + 9.8],
    spotTarget: [EXHIBITION_CENTER.x, 1.45, EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS],
    spotColor: '#fff6ea',
    spotIntensity: 118,
    p1Pos: [EXHIBITION_CENTER.x, 2.9, EXHIBITION_CENTER.z + 10.4],
    p1Color: '#fff4e2',
    p1Intensity: 34,
    p2Pos: [EXHIBITION_CENTER.x - 4.2, 4.0, EXHIBITION_CENTER.z + 8.6],
    p2Color: '#c9daf8',
    p2Intensity: 24,
    p3Pos: [EXHIBITION_CENTER.x + 4.2, 4.0, EXHIBITION_CENTER.z + 4.2],
    p3Color: PALETTE.sodium,
    p3Intensity: 24,
  },
  // Act 05 — Bespoke Studio at [0, 0, -72], camera around [0.85, 1.98, -64.6]
  atelier: {
    spotPos: [1.6, 7.4, -67.2],
    spotTarget: [0.3, 1.52, -72.0],
    spotColor: '#fff6ea',
    spotIntensity: 116,
    p1Pos: [-2.2, 2.8, -68.4],
    p1Color: '#e6effc',
    p1Intensity: 32,
    p2Pos: [2.8, 3.2, -68.8],
    p2Color: '#fff2de',
    p2Intensity: 28,
    p3Pos: [0.4, 3.4, -75.2],
    p3Color: PALETTE.sodium,
    p3Intensity: 28,
  },
};

const _tmpV = new THREE.Vector3();
const _tmpC = new THREE.Color();

/**
 * Constant-count global architectural lighting rig (1 spotLight + 3 pointLights).
 * Keeps NUM_POINT_LIGHTS & NUM_SPOT_LIGHTS strictly invariant across the entire
 * 5-act journey, eliminating synchronous D3D11 HLSL shader recompilations mid-scroll
 * on Intel Iris Xe while dynamically tracking Sound Plaza's 360° carousel & Studio finishes.
 */
export const StationLightRig: React.FC = () => {
  const spotRef = useRef<THREE.SpotLight>(null);
  const p1Ref = useRef<THREE.PointLight>(null);
  const p2Ref = useRef<THREE.PointLight>(null);
  const p3Ref = useRef<THREE.PointLight>(null);
  const spotTarget = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = world.progress;
    let key = 'monolith';
    if (p < 0.068) key = 'silence';
    else if (p < 0.302) key = 'monolith';
    else if (p < 0.388) key = 'explorer';
    else if (p < 0.468) key = 'creator';
    else if (p < 0.548) key = 'social';
    else if (p < 0.608) key = 'sanctuary';
    else if (p < 0.852) key = 'exhibition';
    else key = 'atelier';

    const base = RIG_PRESETS[key];
    const alpha = 1 - Math.exp(-7.5 * dt);

    let spotPos = base.spotPos;
    let targetPos = base.spotTarget;
    let spotColor = base.spotColor;
    let spotIntensity = base.spotIntensity;
    let p1Pos = base.p1Pos;
    let p1Color = base.p1Color;
    let p1Intensity = base.p1Intensity;
    let p2Pos = base.p2Pos;
    let p2Color = base.p2Color;
    let p2Intensity = base.p2Intensity;
    let p3Pos = base.p3Pos;
    let p3Color = base.p3Color;
    let p3Intensity = base.p3Intensity;

    // Flagship bay tracking: follow Reference Duo (u=0.23..0.46) and Arc Cinema Bar (u=0.46..0.69)
    if (key === 'monolith') {
      const u = flagshipLocalProgress(p);
      if (u > 0.23 && u <= 0.46) {
        spotPos = [-3.6, 7.2, 2.4];
        targetPos = [-5.15, 1.72, -2.0];
      } else if (u > 0.46 && u <= 0.69) {
        spotPos = [3.8, 6.8, 2.4];
        targetPos = [5.25, 1.24, -2.0];
      }
    }

    // Dynamic 360° Museum Carousel Key + Front Modeling Fill + Rim + Hover Accent for Sound Plaza
    if (key === 'exhibition') {
      const activeCoord =
        world.focus.active && world.focus.index >= 0
          ? world.focus.index
          : p >= EXHIBITION_START && p <= EXHIBITION_END
          ? world.exhibition.activeCoord || exhibitProgressAt(p)
          : world.exhibition.activeCoord;

      const phi = Math.PI / 2 + activeCoord * (Math.PI / 4);
      const cos = Math.cos(phi);
      const sin = Math.sin(phi);
      const rightX = -sin;
      const rightZ = cos;

      const tx = EXHIBITION_CENTER.x + EXHIBITION_PLINTH_RADIUS * cos;
      const tz = EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS * sin;

      targetPos = [tx, 1.48, tz];
      spotPos = [tx + cos * 3.4, 8.2, tz + sin * 3.4];
      spotIntensity = world.focus.active ? 132 : 118;

      // Front-right eye-level modeling fill so recessed driver cones,铜 domes & phase plugs gleam
      p1Pos = [tx + cos * 3.8 + rightX * 1.4, 2.65, tz + sin * 3.8 + rightZ * 1.4];
      p1Intensity = world.focus.active ? 42 : 34;

      // Secondary side-fill OR hovered plinth spotlight glide
      const hovIdx = world.exhibition.hoveredIdx;
      if (hovIdx >= 0 && !world.focus.active) {
        const hPhi = Math.PI / 2 + hovIdx * (Math.PI / 4);
        p2Pos = [
          EXHIBITION_CENTER.x + (EXHIBITION_PLINTH_RADIUS + 2.6) * Math.cos(hPhi),
          3.1,
          EXHIBITION_CENTER.z + (EXHIBITION_PLINTH_RADIUS + 2.6) * Math.sin(hPhi),
        ];
        p2Color = PALETTE.bone;
        p2Intensity = 36;
      } else {
        p2Pos = [tx + cos * 2.8 - rightX * 2.8, 3.5, tz + sin * 2.8 - rightZ * 2.8];
        p2Color = '#c9daf8';
        p2Intensity = 26;
      }

      // Warm museum rim light behind active plinth arc for silhouette separation
      p3Pos = [tx - cos * 2.8, 4.1, tz - sin * 2.8];
      p3Color = PALETTE.sodium;
      p3Intensity = 26;
    }

    // Studio finish synchronization: mirror active finish accent color on rear studio rim
    if (key === 'atelier' && world.studio.finishRingColor) {
      p3Color = world.studio.finishRingColor;
    }

    spotTarget.position.lerp(_tmpV.set(...targetPos), alpha);
    spotTarget.updateMatrixWorld();

    if (spotRef.current) {
      spotRef.current.position.lerp(_tmpV.set(...spotPos), alpha);
      spotRef.current.color.lerp(_tmpC.set(spotColor), alpha);
      spotRef.current.intensity = THREE.MathUtils.lerp(
        spotRef.current.intensity,
        spotIntensity,
        alpha
      );
    }
    if (p1Ref.current) {
      p1Ref.current.position.lerp(_tmpV.set(...p1Pos), alpha);
      p1Ref.current.color.lerp(_tmpC.set(p1Color), alpha);
      p1Ref.current.intensity = THREE.MathUtils.lerp(
        p1Ref.current.intensity,
        p1Intensity,
        alpha
      );
    }
    if (p2Ref.current) {
      p2Ref.current.position.lerp(_tmpV.set(...p2Pos), alpha);
      p2Ref.current.color.lerp(_tmpC.set(p2Color), alpha);
      p2Ref.current.intensity = THREE.MathUtils.lerp(
        p2Ref.current.intensity,
        p2Intensity,
        alpha
      );
    }
    if (p3Ref.current) {
      p3Ref.current.position.lerp(_tmpV.set(...p3Pos), alpha);
      p3Ref.current.color.lerp(_tmpC.set(p3Color), alpha);
      p3Ref.current.intensity = THREE.MathUtils.lerp(
        p3Ref.current.intensity,
        p3Intensity,
        alpha
      );
    }
  });

  return (
    <group>
      <primitive object={spotTarget} />
      <spotLight
        ref={spotRef}
        target={spotTarget}
        position={[0, 8.6, 5.4]}
        angle={0.58}
        penumbra={0.86}
        intensity={105}
        distance={34}
        color="#fff6ea"
      />
      <pointLight
        ref={p1Ref}
        position={[0, 2.9, 5.6]}
        intensity={28}
        distance={24}
        color="#fff5e4"
      />
      <pointLight
        ref={p2Ref}
        position={[-4.8, 3.6, 2.2]}
        intensity={22}
        distance={24}
        color={PALETTE.cobalt}
      />
      <pointLight
        ref={p3Ref}
        position={[4.8, 3.6, 2.2]}
        intensity={22}
        distance={24}
        color={PALETTE.sodium}
      />
    </group>
  );
};
