import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { QUALITY_PRESETS, QualityTier } from '../../../world/quality';
import { WorldText } from '../WorldText';
import { LightShaft } from '../LightShaft';
import { BlobShadow } from '../BlobShadow';
import { TransducerModel } from '../../3d/TransducerModel';
import { getStoneConcreteMaps } from '../../../world/materials/acousticTextures';

interface MonolithHallProps {
  quality: QualityTier;
  soundEnabled: boolean;
  frequency: number;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/**
 * ACT 01 & 02 — LUMINOUS ARCHITECTURAL FLAGSHIP CHAMBER
 * - Centers Monolith 01 immediately at z = 0 with a balanced studio key / fill / dual-rim
 *   lighting rig and subtle radial atmospheric architectural cyclorama backdrop.
 * - Eliminates the dark void homepage feel while preserving ALPHA's sculpted dark-luxury mood.
 * - Cleanly transitions out before Worlds begin (p >= 0.345).
 */
export const MonolithHall: React.FC<MonolithHallProps> = ({
  quality,
  soundEnabled,
  frequency,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const backdropTextRef = useRef<THREE.Group>(null);
  const qrdMeshRef = useRef<THREE.InstancedMesh>(null);
  const platformRef = useRef<THREE.Group>(null);
  const keyLightRef = useRef<THREE.SpotLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);
  const rimLeftRef = useRef<THREE.PointLight>(null);
  const rimRightRef = useRef<THREE.PointLight>(null);

  const stoneMaps = useMemo(() => getStoneConcreteMaps(), []);

  // Architectural acoustic diffuser ribs along outer walls (far clear at |x| = 11.2)
  const qrdSpecs = useMemo(() => {
    const specs: { x: number; z: number; depth: number; sign: number }[] = [];
    for (let i = 0; i < 22; i++) {
      const z = -9.5 + i * 0.95;
      const depth = (((i * i) % 13) / 13) * 1.15 + 0.28;
      specs.push({ x: -11.4, z, depth, sign: 1 });
      specs.push({ x: 11.4, z, depth, sign: -1 });
    }
    return specs;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Luminous atmospheric architectural backdrop gradient behind Monolith 01
  const backdropMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.FrontSide,
      uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uInk: { value: new THREE.Color('#090d14') },
        uSlate: { value: new THREE.Color('#1d273c') },
        uWarm: { value: new THREE.Color('#4a3420') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uReveal;
        uniform vec3 uInk;
        uniform vec3 uSlate;
        uniform vec3 uWarm;
        varying vec2 vUv;

        void main() {
          vec2 c = vUv - vec2(0.5, 0.42);
          float r = length(c * vec2(1.05, 1.45));
          float halo = smoothstep(0.76, 0.04, r);
          float warmCore = smoothstep(0.46, 0.0, length((vUv - vec2(0.5, 0.34)) * vec2(1.1, 1.6)));
          float ribs = smoothstep(0.92, 1.0, abs(sin(vUv.x * 46.0))) * 0.04 * halo;
          float breathe = 0.95 + 0.05 * sin(uTime * 0.7);

          vec3 col = mix(uInk, uSlate, halo * (0.72 + 0.18 * uReveal) * breathe);
          col = mix(col, uWarm, warmCore * (0.48 + 0.2 * uReveal));
          col += vec3(0.95, 0.76, 0.52) * ribs;

          // Smooth outer vignette blend into world fog/ink
          float edgeFade = smoothstep(0.5, 0.14, abs(vUv.x - 0.5)) * smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
          gl_FragColor = vec4(mix(uInk, col, edgeFade), 1.0);
        }
      `,
    });
  }, []);

  // Refined concentric acoustic light ripples on the gallery floor
  const ringsMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uLevel: { value: 0 },
        uKickAge: { value: 1 },
        uSodium: { value: new THREE.Color(PALETTE.sodium) },
        uCobalt: { value: new THREE.Color(PALETTE.cobalt) },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uLevel;
        uniform float uKickAge;
        uniform vec3 uSodium;
        uniform vec3 uCobalt;
        varying vec2 vUv;

        void main() {
          float r = length(vUv - vec2(0.5)) * 2.0;
          float rings = smoothstep(0.978, 1.0, abs(sin((r * 22.0 - uTime * 1.2) * 3.14159))) * (0.14 + uLevel * 0.45);
          float kickRing = smoothstep(0.032, 0.0, abs(r - uKickAge * 0.9)) * (1.0 - uKickAge) * 0.65;
          float floorAura = smoothstep(0.56, 0.12, r) * 0.14;
          float fade = smoothstep(0.98, 0.16, r) * smoothstep(0.11, 0.16, r);
          vec3 col = mix(uSodium, uCobalt, smoothstep(0.18, 0.85, r));
          float alpha = (rings + kickRing) * fade + floorAura * smoothstep(0.08, 0.15, r);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      backdropMaterial.dispose();
      ringsMaterial.dispose();
    };
  }, [backdropMaterial, ringsMaterial]);

  useFrame((state) => {
    const p = world.progress;
    const isVisible = p < 0.34 || p > 0.96;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (backdropTextRef.current) {
      // Subtle architectural wall watermark stays strictly behind Monolith, hides before world sweep
      backdropTextRef.current.visible = p < 0.29;
    }
    if (!isVisible) return;

    const t = state.clock.getElapsedTime();
    const heroReveal = smoothstep(0.02, 0.18, p);

    if (!world.reduced) {
      ringsMaterial.uniforms.uTime.value = t;
      backdropMaterial.uniforms.uTime.value = t;
    }
    backdropMaterial.uniforms.uReveal.value = heroReveal;
    ringsMaterial.uniforms.uLevel.value = world.audio.level;
    ringsMaterial.uniforms.uKickAge.value = world.audio.kickAge;

    if (platformRef.current) {
      platformRef.current.position.y = -0.06 + heroReveal * 0.06;
    }

    if (qrdMeshRef.current) {
      for (let i = 0; i < qrdSpecs.length; i++) {
        const s = qrdSpecs[i];
        const d = s.depth;
        dummy.position.set(s.x + s.sign * (d * 0.5), 4.2, s.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(d, 8.4, 0.44);
        dummy.updateMatrix();
        qrdMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      qrdMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Immediate luminous product lighting right from p = 0.00 (rises gently on Flagship reveal)
    const intensityBoost = 0.88 + 0.18 * heroReveal;
    if (keyLightRef.current) {
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        66 * intensityBoost,
        0.1
      );
    }
    if (fillLightRef.current) {
      fillLightRef.current.intensity = THREE.MathUtils.lerp(
        fillLightRef.current.intensity,
        32 * intensityBoost,
        0.1
      );
    }
    if (rimLeftRef.current) {
      rimLeftRef.current.intensity = THREE.MathUtils.lerp(
        rimLeftRef.current.intensity,
        28 * intensityBoost,
        0.1
      );
    }
    if (rimRightRef.current) {
      rimRightRef.current.intensity = THREE.MathUtils.lerp(
        rimRightRef.current.intensity,
        30 * intensityBoost,
        0.1
      );
    }
  });

  const useReflector = QUALITY_PRESETS[quality].reflector;

  return (
    <group ref={groupRef}>
      {/* Reflective Dark Architectural Stone Floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 26]} />
        {useReflector ? (
          <MeshReflectorMaterial
            blur={[200, 60]}
            resolution={256}
            mixBlur={0.8}
            mixStrength={1.25}
            roughness={0.62}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#151b27"
            metalness={0.58}
            mirror={0.42}
          />
        ) : (
          <meshStandardMaterial
            color="#161d2a"
            map={stoneMaps.map}
            roughnessMap={stoneMaps.roughnessMap}
            normalMap={stoneMaps.normalMap}
            roughness={0.34}
            metalness={0.54}
          />
        )}
      </mesh>

      {/* Luminous Atmospheric Architectural Backdrop Wall (eliminates flat black homepage void) */}
      <mesh position={[0, 4.4, -8.8]} material={backdropMaterial}>
        <planeGeometry args={[28, 12.5]} />
      </mesh>

      {/* Architectural Acoustic Floor Wave Rings */}
      <mesh
        position={[0, 0.015, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={ringsMaterial}
      >
        <planeGeometry args={[22, 22]} />
      </mesh>

      {/* Flanking QRD Architectural Acoustic Diffuser Walls */}
      <instancedMesh
        ref={qrdMeshRef}
        args={[undefined, undefined, qrdSpecs.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#1c2230"
          roughness={0.5}
          metalness={0.48}
        />
      </instancedMesh>

      {/* Sculpted Flagship Dais & Centrally Framed Monolith 01 */}
      <group ref={platformRef}>
        <mesh position={[0, 0.11, 0]} receiveShadow>
          <cylinderGeometry args={[3.55, 3.8, 0.22, 64]} />
          <meshStandardMaterial
            color="#161b25"
            roughness={0.36}
            metalness={0.72}
          />
        </mesh>
        <mesh position={[0, 0.29, 0]} receiveShadow>
          <cylinderGeometry args={[2.85, 3.05, 0.16, 64]} />
          <meshStandardMaterial
            color="#1e2431"
            roughness={0.28}
            metalness={0.8}
          />
        </mesh>

        {/* Refined Hairline Brass-Sodium Dais Ring */}
        <mesh position={[0, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.78, 0.02, 16, 80]} />
          <meshStandardMaterial
            color={PALETTE.sodium}
            emissive={PALETTE.sodium}
            emissiveIntensity={1.05}
            toneMapped={false}
          />
        </mesh>

        <BlobShadow position={[0, 0.385, 0]} size={4.2} opacity={0.68} />

        {/* Centrally Framed Flagship Monolith 01 (always cleanly assembled in hero gallery) */}
        <TransducerModel
          finish="titanium"
          grilleMaterial="anodized"
          formFactor="monolith"
          scale={2.05}
          position={[0, 2.58, 0]}
          pointerParallax
          frequency={frequency}
          soundEnabled={soundEnabled}
          isReducedMotion={world.reduced}
        />
      </group>

      {/* Subtle Low-Contrast Architectural Wall Relief (never collides with foreground typography) */}
      <group ref={backdropTextRef}>
        <WorldText
          position={[0, 6.45, -8.55]}
          fontSize={3.6}
          color="#d9d4cb"
          letterSpacing={0.14}
          opacity={0.14}
        >
          ALPHA
        </WorldText>
      </group>

      {/* Subtle Zenith Volumetric Cone Highlighting Monolith 01 */}
      <LightShaft
        position={[0, 5.2, 0]}
        scale={[2.6, 1.35, 2.6]}
        color={PALETTE.bone}
        intensity={0.14}
      />

      {/* Premium 4-Point Product Lighting Rig */}
      {/* 1. Controlled Warm Key SpotLight */}
      <spotLight
        ref={keyLightRef}
        position={[4.8, 9.6, 8.2]}
        angle={0.52}
        penumbra={0.82}
        intensity={66}
        distance={36}
        color="#fff4e4"
      />
      {/* 2. Soft Cool-Bone Front Fill Light (reveals baffle machining, phase plug & woofer cone on Frame 1) */}
      <pointLight
        ref={fillLightRef}
        position={[-4.8, 3.6, 7.6]}
        intensity={32}
        distance={24}
        color="#dce7ff"
      />
      {/* 3. Lower Front Modeling Uplight */}
      <pointLight
        position={[1.4, 1.65, 5.8]}
        intensity={22}
        distance={16}
        color={PALETTE.bone}
      />
      {/* 4. Sculpted Dual Back-Rim Lights (Cobalt Left + Warm Sodium Right) */}
      <pointLight
        ref={rimLeftRef}
        position={[-4.8, 4.6, -4.4]}
        intensity={28}
        distance={24}
        color={PALETTE.cobalt}
      />
      <pointLight
        ref={rimRightRef}
        position={[4.8, 4.2, -4.4]}
        intensity={30}
        distance={24}
        color={PALETTE.sodium}
      />
    </group>
  );
};
