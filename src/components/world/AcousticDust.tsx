import React, { useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../world/state';
import { QUALITY_PRESETS, QualityTier } from '../../world/quality';
import { PALETTE } from '../../world/palette';

interface AcousticDustProps {
  quality: QualityTier;
}

export const AcousticDust: React.FC<AcousticDustProps> = ({ quality }) => {
  const count = QUALITY_PRESETS[quality].dust;

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);

    let seed = 4201;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 44; // x: -22..22
      positions[i * 3 + 1] = rand() * 12; // y: 0..12
      positions[i * 3 + 2] = -95 + rand() * 102; // z: -95..7 (keep Hero open air completely particle-free)
      seeds[i] = rand() * Math.PI * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uLevel: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
        uBone: { value: new THREE.Color(PALETTE.bone) },
        uSodium: { value: new THREE.Color(PALETTE.sodium) },
      },
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime;
        uniform float uLevel;
        uniform float uPixelRatio;
        varying float vMix;
        varying float vAlpha;

        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.35 + aSeed) * 0.45;
          p.y += cos(uTime * 0.28 + aSeed * 1.7) * 0.35;
          p.z += sin(uTime * 0.22 + aSeed * 0.9) * 0.45;

          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          float dist = max(1.0, -mvPosition.z);
          gl_PointSize = (18.0 / dist) * uPixelRatio * (1.0 + uLevel * 1.5);
          vMix = fract(aSeed * 0.37) * (0.35 + uLevel * 0.65);
          vAlpha = smoothstep(85.0, 8.0, dist) * 0.55;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uBone;
        uniform vec3 uSodium;
        varying float vMix;
        varying float vAlpha;

        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float soft = smoothstep(0.5, 0.05, d);
          vec3 col = mix(uBone, uSodium, vMix);
          gl_FragColor = vec4(col, soft * vAlpha);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    if (!world.reduced) {
      material.uniforms.uTime.value = state.clock.getElapsedTime();
    }
    material.uniforms.uLevel.value = world.audio.level;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
};
