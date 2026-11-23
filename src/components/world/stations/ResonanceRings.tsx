import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';

const RING_COUNT = 20;
const RIB_TOTAL = RING_COUNT * 2;

export const ResonanceRings: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const collarRef = useRef<THREE.InstancedMesh>(null);
  const ribRef = useRef<THREE.InstancedMesh>(null);
  const throatLightRef = useRef<THREE.PointLight>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const sodium = useMemo(() => new THREE.Color(PALETTE.sodium), []);
  const cobalt = useMemo(() => new THREE.Color(PALETTE.cobalt), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    if (meshRef.current) {
      for (let i = 0; i < RING_COUNT; i++) {
        meshRef.current.setColorAt(i, sodium);
      }
      if (meshRef.current.instanceColor) {
        meshRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [sodium]);

  useFrame((state) => {
    const p = world.progress;
    const isVisible = p >= 0.39 && p <= 0.51;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible || !meshRef.current) return;

    const t = state.clock.getElapsedTime();
    const freq = world.frequency;
    const level = world.audio.level;
    const freqNorm = Math.max(0, Math.min(1, (freq - 1) / 5));

    // Smoothly emerge as visitor transitions from Anatomy breakdown into Going Inside (p 0.40 -> 0.46)
    const approachScale =
      p < 0.4 ? 0.72 : 0.72 + 0.34 * Math.min(1, (p - 0.4) / 0.06);

    for (let i = 0; i < RING_COUNT; i++) {
      const z = -2.8 - i * 0.68;
      const pulse = world.reduced
        ? 1
        : 1 + 0.045 * Math.sin(i * 0.65 - t * freq * 1.1) * (0.35 + level);

      dummy.position.set(0, 2.05, z);
      dummy.rotation.set(0, 0, i * 0.04);
      dummy.scale.set(pulse * approachScale, pulse * approachScale, 1);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);

      const mixT = Math.min(1, (i / (RING_COUNT - 1)) * 0.65 + freqNorm * 0.35);
      tmpColor.copy(sodium).lerp(cobalt, mixT);
      meshRef.current.setColorAt(i, tmpColor);

      if (collarRef.current) {
        const collarScale = (0.94 + (i / RING_COUNT) * 0.14) * approachScale;
        dummy.position.set(0, 2.05, z);
        dummy.rotation.set(0, 0, i * 0.075);
        dummy.scale.set(collarScale, collarScale, 1);
        dummy.updateMatrix();
        collarRef.current.setMatrixAt(i, dummy.matrix);
      }

      if (ribRef.current) {
        for (let s = 0; s < 2; s++) {
          const side = s === 0 ? -1 : 1;
          const idx = i * 2 + s;
          dummy.position.set(side * (3.95 + (i % 2) * 0.25) * approachScale, 2.05, z);
          dummy.rotation.set(0, side * 0.18, 0);
          dummy.scale.set(1, approachScale, 1);
          dummy.updateMatrix();
          ribRef.current.setMatrixAt(idx, dummy.matrix);
        }
      }
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
    if (collarRef.current) {
      collarRef.current.instanceMatrix.needsUpdate = true;
    }
    if (ribRef.current) {
      ribRef.current.instanceMatrix.needsUpdate = true;
    }
    if (throatLightRef.current) {
      throatLightRef.current.intensity = 14 + level * 8;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Harmonic Emissive Interior Waveguide Rings */}
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, RING_COUNT]}
        frustumCulled={false}
      >
        <torusGeometry args={[3.2, 0.025, 16, 72]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </instancedMesh>

      {/* Outer Faceted Acoustic Transducer Housing Collars */}
      <instancedMesh
        ref={collarRef}
        args={[undefined, undefined, RING_COUNT]}
        frustumCulled={false}
      >
        <torusGeometry args={[4.15, 0.22, 4, 16]} />
        <meshStandardMaterial color="#0d1119" metalness={0.78} roughness={0.34} />
      </instancedMesh>

      {/* Vertical Internal Baffle Fin Ribs */}
      <instancedMesh
        ref={ribRef}
        args={[undefined, undefined, RIB_TOTAL]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.14, 3.6, 0.42]} />
        <meshStandardMaterial color="#141a26" metalness={0.62} roughness={0.42} />
      </instancedMesh>

      {/* Core Chamber Lighting Anchor */}
      <pointLight
        ref={throatLightRef}
        position={[0, 2.05, -9.5]}
        color={PALETTE.cobalt}
        intensity={14}
        distance={24}
      />
    </group>
  );
};
