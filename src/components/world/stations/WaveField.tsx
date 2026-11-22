import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { QUALITY_PRESETS, QualityTier } from '../../../world/quality';
import { local } from '../../../world/journey';

interface WaveFieldProps {
  quality: QualityTier;
}

const VANE_COUNT = 32;

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export const WaveField: React.FC<WaveFieldProps> = ({ quality }) => {
  const groupRef = useRef<THREE.Group>(null);
  const prismRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const ringCRef = useRef<THREE.Mesh>(null);
  const vanesRef = useRef<THREE.InstancedMesh>(null);

  const seg = QUALITY_PRESETS[quality].terrainSegments;

  const vaneSpecs = useMemo(() => {
    const specs: { angle: number; phase: number; radius: number }[] = [];
    for (let i = 0; i < VANE_COUNT; i++) {
      const angle = (i / VANE_COUNT) * Math.PI * 2;
      specs.push({ angle, phase: i * 0.35, radius: 6.4 });
    }
    return specs;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const vaneColors = useMemo(
    () =>
      Array.from({ length: VANE_COUNT }, (_, i) =>
        new THREE.Color(i % 2 === 0 ? PALETTE.sodium : PALETTE.cobalt)
      ),
    []
  );

  // Mirror-Crisp Concentric Harmonic Dispersion Basin Shader
  const floorMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDrive: { value: 0.45 },
        uDirectivity: { value: new THREE.Vector2(0, 0) },
        uSodium: { value: new THREE.Color(PALETTE.sodium) },
        uCobalt: { value: new THREE.Color(PALETTE.cobalt) },
        uInk: { value: new THREE.Color(PALETTE.ink) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vW;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vW = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uDrive;
        uniform vec2 uDirectivity;
        uniform vec3 uSodium;
        uniform vec3 uCobalt;
        uniform vec3 uInk;
        varying vec3 vW;

        void main() {
          vec2 center = vec2(0.0, -31.0);
          vec2 rel = vW.xz - center;
          float r = length(rel);

          // Expanding 360-degree harmonic dispersion rings
          float ringPhase = r * 1.45 - uTime * 2.1;
          float ringBand = smoothstep(0.86, 0.99, sin(ringPhase) * 0.5 + 0.5);

          // Directional stereo beam lobe sweeping smoothly with pointer X
          vec2 dir = normalize(rel + vec2(0.0001));
          vec2 steer = normalize(vec2(uDirectivity.x, 1.0));
          float beam = pow(max(0.0, dot(dir, steer)), 3.0) * 0.65;

          float fade = smoothstep(26.0, 2.5, r);
          vec3 colMix = mix(uCobalt, uSodium, clamp(0.25 + beam + 0.35 * sin(r * 0.35 - uTime), 0.0, 1.0));
          vec3 col = uInk * 0.92 + colMix * (ringBand * (0.35 + 0.7 * uDrive) + beam * 0.35) * fade;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    if (vanesRef.current) {
      for (let i = 0; i < VANE_COUNT; i++) {
        vanesRef.current.setColorAt(i, vaneColors[i]);
      }
      if (vanesRef.current.instanceColor) {
        vanesRef.current.instanceColor.needsUpdate = true;
      }
    }
    return () => {
      floorMaterial.dispose();
    };
  }, [floorMaterial, vaneColors]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = world.progress;
    const isVisible = (p >= 0.41 && p <= 0.65) || p > 0.95;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    const t = state.clock.getElapsedTime();
    const fieldLocal = local(p, 'field');
    const scrollCurve =
      smoothstep(0.0, 0.4, fieldLocal) * (1 - 0.4 * smoothstep(0.75, 1.0, fieldLocal));
    const liveLevel = world.audio.enabled ? world.audio.level * 1.4 : 0;
    const drive = 0.35 + scrollCurve * 0.55 + liveLevel;

    if (!world.reduced) {
      floorMaterial.uniforms.uTime.value = t;
      floorMaterial.uniforms.uDrive.value = drive;
      floorMaterial.uniforms.uDirectivity.value.x = THREE.MathUtils.damp(
        floorMaterial.uniforms.uDirectivity.value.x,
        state.pointer.x * 1.25,
        4,
        dt
      );
      world.field.pan = THREE.MathUtils.clamp(state.pointer.x * 0.5, -0.5, 0.5);
    }

    if (prismRef.current && !world.reduced) {
      prismRef.current.position.y = 2.0 + Math.sin(t * 1.5) * 0.14;
      prismRef.current.rotation.y = t * 0.45 + state.pointer.x * 0.85;
    }

    if (ringARef.current && !world.reduced) {
      ringARef.current.rotation.x = Math.PI * 0.38 + Math.sin(t * 0.9) * 0.18;
      ringARef.current.rotation.y = t * 0.55;
    }
    if (ringBRef.current && !world.reduced) {
      ringBRef.current.rotation.x = -Math.PI * 0.34 + Math.cos(t * 0.8) * 0.2;
      ringBRef.current.rotation.z = -t * 0.42;
    }
    if (ringCRef.current && !world.reduced) {
      ringCRef.current.rotation.y = -t * 0.35;
    }

    if (vanesRef.current) {
      for (let i = 0; i < VANE_COUNT; i++) {
        const sp = vaneSpecs[i];
        const amp = world.reduced
          ? 0.45
          : 0.45 + 0.85 * drive * (0.5 + 0.5 * Math.sin(t * 2.4 - sp.phase));
        const h = 0.5 + amp * 1.65;
        dummy.position.set(
          Math.cos(sp.angle) * sp.radius,
          h * 0.5 + 0.05,
          -31 + Math.sin(sp.angle) * sp.radius
        );
        dummy.rotation.set(0, -sp.angle, 0);
        dummy.scale.set(1, h, 1);
        dummy.updateMatrix();
        vanesRef.current.setMatrixAt(i, dummy.matrix);
      }
      vanesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Mirror-Crisp 360° Dispersion Basin Floor */}
      <mesh
        position={[0, 0.01, -31]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={floorMaterial}
      >
        <planeGeometry args={[52, 42, Math.max(8, seg / 4), Math.max(8, seg / 4)]} />
      </mesh>

      {/* Suspended 360° Acoustic Prism Core + Gyroscope Wavefront Rings */}
      <group position={[0, 0, -31]}>
        <group ref={prismRef} position={[0, 2.0, 0]}>
          {/* Chrome-Obsidian Octahedral Soundcore */}
          <mesh>
            <octahedronGeometry args={[0.72, 1]} />
            <meshPhysicalMaterial
              color="#d8d4cb"
              metalness={0.96}
              roughness={0.08}
              clearcoat={0.9}
              clearcoatRoughness={0.06}
              envMapIntensity={2.0}
            />
          </mesh>
          {/* Glowing Acoustic Waist Band */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.88, 0.025, 12, 56]} />
            <meshStandardMaterial
              color={PALETTE.sodium}
              emissive={PALETTE.sodium}
              emissiveIntensity={2.4}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Three Orbiting Spatial Dispersion Rings */}
        <mesh ref={ringARef} position={[0, 2.0, 0]}>
          <torusGeometry args={[1.85, 0.022, 14, 72]} />
          <meshStandardMaterial
            color={PALETTE.cobalt}
            emissive={PALETTE.cobalt}
            emissiveIntensity={1.65}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={ringBRef} position={[0, 2.0, 0]}>
          <torusGeometry args={[2.35, 0.02, 14, 72]} />
          <meshStandardMaterial
            color={PALETTE.sodium}
            emissive={PALETTE.sodium}
            emissiveIntensity={1.45}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={ringCRef} position={[0, 2.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.95, 0.018, 12, 84]} />
          <meshStandardMaterial
            color="#e6e1d6"
            metalness={0.95}
            roughness={0.14}
          />
        </mesh>

        {/* Grounded Chrome Horizon Plinth beneath Prism */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[2.6, 2.9, 0.12, 56]} />
          <meshPhysicalMaterial
            color="#151923"
            metalness={0.9}
            roughness={0.18}
            clearcoat={0.65}
          />
        </mesh>
      </group>

      {/* 32 Radial Harmonic Spectrum Blades */}
      <instancedMesh
        ref={vanesRef}
        args={[undefined, undefined, VANE_COUNT]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.08, 1, 0.24]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#4a7cf0"
          emissiveIntensity={0.45}
          metalness={0.88}
          roughness={0.2}
        />
      </instancedMesh>

      {/* Crisp Beacon Lighting */}
      <pointLight
        position={[0, 4.2, -31]}
        color={PALETTE.sodium}
        intensity={26}
        distance={26}
      />
      <pointLight
        position={[0, 3.0, -25]}
        color={PALETTE.cobalt}
        intensity={18}
        distance={22}
      />
    </group>
  );
};
