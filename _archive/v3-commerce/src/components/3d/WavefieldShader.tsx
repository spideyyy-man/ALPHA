import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StoryState } from '../../types';

interface WavefieldShaderProps {
  frequency?: number;
  amplitude?: number;
  colorA?: string;
  colorB?: string;
  storyRef: React.MutableRefObject<StoryState>;
  forceVisible?: boolean;
}

export const WavefieldShader: React.FC<WavefieldShaderProps> = ({
  frequency = 2.4,
  amplitude = 0.34,
  colorA = '#ff4d1c',
  colorB = '#d4a359',
  storyRef,
  forceVisible = false,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFrequency: { value: frequency },
      uAmplitude: { value: amplitude },
      uIntensity: { value: 0.28 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const vertexShader = `
    varying vec2 vUv;
    varying float vElevation;
    varying float vDist;
    uniform float uTime;
    uniform float uFrequency;
    uniform float uAmplitude;
    uniform float uIntensity;

    void main() {
      vUv = uv;
      vec4 modelPosition = modelMatrix * vec4(position, 1.0);

      float dist = length(modelPosition.xz);
      vDist = dist;

      float wave1 = sin(dist * uFrequency * 2.2 - uTime * 3.4);
      float wave2 = cos(dist * (uFrequency * 1.15) - uTime * 2.2) * 0.45;
      float elevation = (wave1 + wave2) * uAmplitude * uIntensity * exp(-dist * 0.22);

      modelPosition.y += elevation;
      vElevation = elevation;

      gl_Position = projectionMatrix * viewMatrix * modelPosition;
    }
  `;

  const fragmentShader = `
    varying vec2 vUv;
    varying float vElevation;
    varying float vDist;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    uniform float uIntensity;
    uniform float uFrequency;
    uniform float uTime;

    void main() {
      float crest = smoothstep(-0.22, 0.28, vElevation);
      vec3 baseColor = mix(uColorA, uColorB, crest);

      float ringLine = abs(sin(vDist * uFrequency * 2.2 - uTime * 3.4));
      float isoGlow = smoothstep(0.92, 0.995, ringLine) * 0.85;
      vec3 finalColor = baseColor + vec3(1.0, 0.85, 0.72) * isoGlow;

      float distFromCenter = length(vUv - vec2(0.5));
      float alpha = smoothstep(0.5, 0.1, distFromCenter) * (0.14 + uIntensity * 0.75);

      gl_FragColor = vec4(finalColor, alpha);
    }
  `;

  useFrame((_, delta) => {
    if (!materialRef.current) return;
    const u = materialRef.current.uniforms;
    u.uTime.value += delta;
    u.uFrequency.value = THREE.MathUtils.lerp(u.uFrequency.value, frequency, 0.12);
    u.uAmplitude.value = amplitude;
    const targetIntensity = forceVisible
      ? 1.0
      : Math.max(0.2, storyRef.current.wavefieldIntensity);
    u.uIntensity.value = THREE.MathUtils.lerp(
      u.uIntensity.value,
      targetIntensity,
      0.08
    );
    u.uColorA.value.lerp(new THREE.Color(colorA), 0.1);
    u.uColorB.value.lerp(new THREE.Color(colorB), 0.1);
  });

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -1.55, 0]}
    >
      <planeGeometry args={[12, 12, 64, 64]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};
