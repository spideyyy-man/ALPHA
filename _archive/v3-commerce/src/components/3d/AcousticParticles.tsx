import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StoryState } from '../../types';

interface AcousticParticlesProps {
  color: string;
  soundEnabled: boolean;
  isReducedMotion: boolean;
  storyRef: React.MutableRefObject<StoryState>;
}

export const AcousticParticles: React.FC<AcousticParticlesProps> = ({
  color = '#ff4d1c',
  soundEnabled,
  isReducedMotion,
  storyRef,
}) => {
  const pointsRef = useRef<THREE.Points>(null);

  const count = 140;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.0 + Math.random() * 4.5;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 4.2;
      arr[i * 3] = Math.cos(theta) * r;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(theta) * r;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current || isReducedMotion) return;
    const speed = soundEnabled ? 0.14 : 0.04;
    pointsRef.current.rotation.y += delta * speed;
    pointsRef.current.position.y =
      Math.sin(state.clock.getElapsedTime() * 0.6) * 0.12;
    const mat = pointsRef.current.material as THREE.PointsMaterial;
    if (mat) {
      mat.opacity = THREE.MathUtils.lerp(
        mat.opacity,
        0.22 + storyRef.current.particleIntensity * 0.45,
        0.08
      );
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.036}
        transparent
        opacity={0.35}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
