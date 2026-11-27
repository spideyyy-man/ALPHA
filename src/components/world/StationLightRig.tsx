import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../world/state';
import { PALETTE } from '../../world/palette';
import { EXHIBITION_CENTER } from '../../world/journey';

interface LightState {
  spotPos: [number, number, number];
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
    spotPos: [0, 8.5, 4.2],
    spotColor: '#fff6ea',
    spotIntensity: 95,
    p1Pos: [0, 2.8, 5.2],
    p1Color: '#fff5e4',
    p1Intensity: 24,
    p2Pos: [-4.8, 3.6, 2.2],
    p2Color: PALETTE.cobalt,
    p2Intensity: 22,
    p3Pos: [4.8, 3.6, 2.2],
    p3Color: PALETTE.sodium,
    p3Intensity: 22,
  },
  monolith: {
    spotPos: [0, 9.0, 3.5],
    spotColor: '#fff6ea',
    spotIntensity: 110,
    p1Pos: [-4.6, 3.8, 1.1],
    p1Color: '#ffdcb4',
    p1Intensity: 32,
    p2Pos: [4.85, 3.6, 1.1],
    p2Color: '#d2e2ff',
    p2Intensity: 30,
    p3Pos: [0, 2.6, 4.8],
    p3Color: '#fff5e4',
    p3Intensity: 22,
  },
  explorer: {
    spotPos: [18, 8.0, -30],
    spotColor: '#9ab8e8',
    spotIntensity: 65,
    p1Pos: [16.5, 2.0, -34.2],
    p1Color: '#ffbe6e',
    p1Intensity: 26,
    p2Pos: [15.5, 5.2, -37.0],
    p2Color: '#6f97db',
    p2Intensity: 22,
    p3Pos: [20.5, 3.2, -31.5],
    p3Color: '#c9d7ee',
    p3Intensity: 16,
  },
  creator: {
    spotPos: [-18, 7.2, -41],
    spotColor: '#fff0d8',
    spotIntensity: 75,
    p1Pos: [-18.2, 2.4, -44.2],
    p1Color: '#ffbe6e',
    p1Intensity: 28,
    p2Pos: [-20.5, 4.2, -42.5],
    p2Color: '#6f97d4',
    p2Intensity: 18,
    p3Pos: [-15.8, 3.8, -42.0],
    p3Color: PALETTE.bone,
    p3Intensity: 18,
  },
  social: {
    spotPos: [17, 7.8, -51],
    spotColor: '#d4e2ff',
    spotIntensity: 70,
    p1Pos: [16.1, 1.4, -54.5],
    p1Color: '#ff9642',
    p1Intensity: 34,
    p2Pos: [19.4, 4.6, -52.5],
    p2Color: PALETTE.cobalt,
    p2Intensity: 22,
    p3Pos: [14.8, 3.8, -55.8],
    p3Color: '#ffba6b',
    p3Intensity: 18,
  },
  sanctuary: {
    spotPos: [-17, 6.8, -61],
    spotColor: '#ffe8cc',
    spotIntensity: 68,
    p1Pos: [-16.8, 3.6, -65.5],
    p1Color: '#9ebde8',
    p1Intensity: 24,
    p2Pos: [-19.8, 2.8, -65.0],
    p2Color: '#ffbe6e',
    p2Intensity: 22,
    p3Pos: [-14.2, 3.2, -64.0],
    p3Color: '#d8c5ae',
    p3Intensity: 16,
  },
  exhibition: {
    spotPos: [EXHIBITION_CENTER.x, 9.2, EXHIBITION_CENTER.z + 5.2],
    spotColor: '#fff6ea',
    spotIntensity: 115,
    p1Pos: [EXHIBITION_CENTER.x, 2.8, EXHIBITION_CENTER.z + 7.4],
    p1Color: '#fff4e0',
    p1Intensity: 28,
    p2Pos: [EXHIBITION_CENTER.x - 5.2, 4.2, EXHIBITION_CENTER.z + 3.2],
    p2Color: PALETTE.cobalt,
    p2Intensity: 22,
    p3Pos: [EXHIBITION_CENTER.x + 5.2, 4.2, EXHIBITION_CENTER.z + 3.2],
    p3Color: PALETTE.sodium,
    p3Intensity: 22,
  },
  atelier: {
    spotPos: [2.4, 7.2, -89.6],
    spotColor: '#fff5e6',
    spotIntensity: 95,
    p1Pos: [-1.4, 2.3, -89.8],
    p1Color: '#e2ebfc',
    p1Intensity: 28,
    p2Pos: [-2.2, 2.8, -99.6],
    p2Color: '#c6d8fa',
    p2Intensity: 26,
    p3Pos: [3.2, 2.6, -92.6],
    p3Color: PALETTE.sodium,
    p3Intensity: 24,
  },
};

const _tmpV = new THREE.Vector3();
const _tmpC = new THREE.Color();

/**
 * Constant-count global architectural lighting rig (1 spotLight + 3 pointLights).
 * Keeps NUM_POINT_LIGHTS & NUM_SPOT_LIGHTS strictly invariant across the entire
 * 5-act journey, eliminating synchronous D3D11 HLSL shader recompilations mid-scroll
 * on Intel Iris Xe and integrated GPUs.
 */
export const StationLightRig: React.FC = () => {
  const spotRef = useRef<THREE.SpotLight>(null);
  const p1Ref = useRef<THREE.PointLight>(null);
  const p2Ref = useRef<THREE.PointLight>(null);
  const p3Ref = useRef<THREE.PointLight>(null);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = world.progress;
    let key = 'monolith';
    if (p < 0.068) key = 'silence';
    else if (p < 0.305) key = 'monolith';
    else if (p < 0.388) key = 'explorer';
    else if (p < 0.464) key = 'creator';
    else if (p < 0.544) key = 'social';
    else if (p < 0.602) key = 'sanctuary';
    else if (p < 0.848) key = 'exhibition';
    else key = 'atelier';

    const cfg = RIG_PRESETS[key];
    const alpha = 1 - Math.exp(-6.5 * dt);

    if (spotRef.current) {
      spotRef.current.position.lerp(_tmpV.set(...cfg.spotPos), alpha);
      spotRef.current.color.lerp(_tmpC.set(cfg.spotColor), alpha);
      spotRef.current.intensity = THREE.MathUtils.lerp(
        spotRef.current.intensity,
        cfg.spotIntensity,
        alpha
      );
    }
    if (p1Ref.current) {
      p1Ref.current.position.lerp(_tmpV.set(...cfg.p1Pos), alpha);
      p1Ref.current.color.lerp(_tmpC.set(cfg.p1Color), alpha);
      p1Ref.current.intensity = THREE.MathUtils.lerp(
        p1Ref.current.intensity,
        cfg.p1Intensity,
        alpha
      );
    }
    if (p2Ref.current) {
      p2Ref.current.position.lerp(_tmpV.set(...cfg.p2Pos), alpha);
      p2Ref.current.color.lerp(_tmpC.set(cfg.p2Color), alpha);
      p2Ref.current.intensity = THREE.MathUtils.lerp(
        p2Ref.current.intensity,
        cfg.p2Intensity,
        alpha
      );
    }
    if (p3Ref.current) {
      p3Ref.current.position.lerp(_tmpV.set(...cfg.p3Pos), alpha);
      p3Ref.current.color.lerp(_tmpC.set(cfg.p3Color), alpha);
      p3Ref.current.intensity = THREE.MathUtils.lerp(
        p3Ref.current.intensity,
        cfg.p3Intensity,
        alpha
      );
    }
  });

  return (
    <group>
      <spotLight
        ref={spotRef}
        position={[0, 8.5, 4.2]}
        angle={0.62}
        penumbra={0.85}
        intensity={95}
        distance={32}
        color="#fff6ea"
      />
      <pointLight
        ref={p1Ref}
        position={[0, 2.8, 5.2]}
        intensity={24}
        distance={22}
        color="#fff5e4"
      />
      <pointLight
        ref={p2Ref}
        position={[-4.8, 3.6, 2.2]}
        intensity={22}
        distance={22}
        color={PALETTE.cobalt}
      />
      <pointLight
        ref={p3Ref}
        position={[4.8, 3.6, 2.2]}
        intensity={22}
        distance={22}
        color={PALETTE.sodium}
      />
    </group>
  );
};
