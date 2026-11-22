import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';

const RING_COUNT = 20;

export const ResonanceRings: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.InstancedMesh>(null);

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
    const isVisible = p >= 0.38 && p <= 0.5;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible || !meshRef.current) return;

    const t = state.clock.getElapsedTime();
    const freq = world.frequency;
    const level = world.audio.level;
    const freqNorm = Math.max(0, Math.min(1, (freq - 1) / 5));

    // Smoothly emerge as visitor transitions from Anatomy breakdown into Going Inside (p 0.39 -> 0.46)
    const approachScale =
      p < 0.39 ? 0.72 : 0.72 + 0.34 * Math.min(1, (p - 0.39) / 0.07);

    for (let i = 0; i < RING_COUNT; i++) {
      const z = -2.8 - i * 0.65;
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
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, RING_COUNT]}
        frustumCulled={false}
      >
        <torusGeometry args={[3.2, 0.025, 16, 72]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </instancedMesh>
    </group>
  );
};
