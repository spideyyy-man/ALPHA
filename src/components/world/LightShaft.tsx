import React, { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { PALETTE } from '../../world/palette';

interface LightShaftProps {
  position?: [number, number, number];
  color?: string;
  intensity?: number;
  scale?: [number, number, number];
}

export const LightShaft: React.FC<LightShaftProps> = ({
  position = [0, 3.5, 0],
  color = PALETTE.sodium,
  intensity = 0.22,
  scale = [1, 1, 1],
}) => {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uIntensity: { value: intensity },
      },
      vertexShader: /* glsl */ `
        varying vec3 vN;
        varying vec3 vView;
        varying float vY;

        void main() {
          vY = uv.y;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vView = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uIntensity;
        varying vec3 vN;
        varying vec3 vView;
        varying float vY;

        void main() {
          float alpha = pow(abs(dot(vN, vView)), 2.0) * pow(vY, 1.5) * uIntensity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });
  }, [color, intensity]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  return (
    <mesh position={position} scale={scale} material={material}>
      <cylinderGeometry args={[0.15, 1.2, 7, 32, 1, true]} />
    </mesh>
  );
};
