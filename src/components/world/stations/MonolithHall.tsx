import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { QUALITY_PRESETS, QualityTier } from '../../../world/quality';
import { breakdownPhaseAt } from '../../../world/journey';
import { HARDWARE_COMPONENTS } from '../../../data/productData';
import { WorldText } from '../WorldText';
import { LightShaft } from '../LightShaft';
import { BlobShadow } from '../BlobShadow';
import { TransducerModel } from '../../3d/TransducerModel';
import { HardwareSubsystem } from '../../../types';

interface MonolithHallProps {
  quality: QualityTier;
  activeSubsystem: HardwareSubsystem;
  onSelectSubsystem: (sub: HardwareSubsystem) => void;
  soundEnabled: boolean;
  frequency: number;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export const MonolithHall: React.FC<MonolithHallProps> = ({
  quality,
  activeSubsystem,
  onSelectSubsystem,
  soundEnabled,
  frequency,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const backdropTextRef = useRef<THREE.Group>(null);
  const qrdMeshRef = useRef<THREE.InstancedMesh>(null);
  const platformRef = useRef<THREE.Group>(null);
  const keyLightRef = useRef<THREE.SpotLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);

  const qrdSpecs = useMemo(() => {
    const specs: { x: number; z: number; depth: number; sign: number }[] = [];
    for (let i = 0; i < 28; i++) {
      const z = -13.5 + i * 1.0;
      const depth = (((i * i) % 17) / 17) * 1.6 + 0.3;
      specs.push({ x: -12, z, depth, sign: 1 });
      specs.push({ x: 12, z, depth, sign: -1 });
    }
    return specs;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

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
          float rings = smoothstep(0.97, 1.0, abs(sin((r * 28.0 - uTime * 1.6) * 3.14159))) * (0.18 + uLevel * 0.6);
          float kickRing = smoothstep(0.035, 0.0, abs(r - uKickAge * 0.9)) * (1.0 - uKickAge) * 0.85;
          float fade = smoothstep(1.0, 0.15, r) * smoothstep(0.08, 0.14, r);
          vec3 col = mix(uSodium, uCobalt, smoothstep(0.15, 0.9, r));
          float alpha = (rings + kickRing) * fade;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      ringsMaterial.dispose();
    };
  }, [ringsMaterial]);

  useFrame((state) => {
    const p = world.progress;
    const isVisible = p < 0.455 || p > 0.96;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (backdropTextRef.current) {
      // Hide wall lettering cleanly before visitor enters Going Inside waveguide (p ~ 0.405)
      backdropTextRef.current.visible = p < 0.405;
    }
    if (!isVisible) return;

    const t = state.clock.getElapsedTime();
    const kickAge = world.audio.kickAge;

    if (!world.reduced) {
      ringsMaterial.uniforms.uTime.value = t;
    }
    ringsMaterial.uniforms.uLevel.value = world.audio.level;
    ringsMaterial.uniforms.uKickAge.value = kickAge;

    if (platformRef.current) {
      const rise = smoothstep(0.11, 0.21, p);
      platformRef.current.position.y = -0.25 + rise * 0.25;
    }

    if (qrdMeshRef.current) {
      for (let i = 0; i < qrdSpecs.length; i++) {
        const s = qrdSpecs[i];
        const d = s.depth;
        dummy.position.set(s.x + s.sign * (d * 0.5), 4.5, s.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(d, 9, 0.48);
        dummy.updateMatrix();
        qrdMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      qrdMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    const heroReveal = smoothstep(0.11, 0.21, p);
    const inGoingInside = p >= 0.41 && p <= 0.48;
    const dimFactor = inGoingInside ? 0.42 : 0.14 + 0.86 * heroReveal;
    if (keyLightRef.current) {
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        42 * dimFactor,
        0.1
      );
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        18 * (inGoingInside ? 0.42 : 0.35 + 0.65 * heroReveal),
        0.1
      );
    }
  });

  const getHeroExplosion = () => {
    if (world.explosionOverride !== null) return world.explosionOverride;
    const p = world.progress;
    const enter = smoothstep(0.245, 0.27, p);
    const exit = 1 - smoothstep(0.415, 0.455, p);
    return enter * exit * (0.72 + 0.28 * smoothstep(0.27, 0.38, p));
  };

  const getScrollHighlightedPart = (): HardwareSubsystem => {
    const p = world.progress;
    if (p >= 0.26 && p < 0.41) {
      const idx = breakdownPhaseAt(p);
      return HARDWARE_COMPONENTS[idx]?.subsystem ?? 'all';
    }
    return 'all';
  };

  const useReflector = QUALITY_PRESETS[quality].reflector;

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 34]} />
        {useReflector ? (
          <MeshReflectorMaterial
            blur={[0, 0]}
            resolution={256}
            mixBlur={0}
            mixStrength={1.1}
            roughness={0.75}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color={PALETTE.ink2}
            metalness={0.5}
            mirror={0.35}
          />
        ) : (
          <meshStandardMaterial
            color={PALETTE.ink2}
            roughness={0.35}
            metalness={0.6}
          />
        )}
      </mesh>

      <mesh
        position={[0, 0.015, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={ringsMaterial}
      >
        <planeGeometry args={[30, 30]} />
      </mesh>

      <instancedMesh
        ref={qrdMeshRef}
        args={[undefined, undefined, qrdSpecs.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={PALETTE.graphite}
          roughness={0.55}
          metalness={0.45}
        />
      </instancedMesh>

      <group ref={platformRef}>
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[3.2, 3.4, 0.4, 64]} />
          <meshStandardMaterial
            color={PALETTE.graphite}
            roughness={0.35}
            metalness={0.7}
          />
        </mesh>

        <mesh position={[0, 0.41, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.05, 0.022, 16, 72]} />
          <meshStandardMaterial
            color={PALETTE.sodium}
            emissive={PALETTE.sodium}
            emissiveIntensity={0.85}
            toneMapped={false}
          />
        </mesh>

        <BlobShadow position={[0, 0.42, 0]} size={4.2} opacity={0.7} />

        <TransducerModel
          finish="titanium"
          grilleMaterial="anodized"
          formFactor="monolith"
          scale={2}
          position={[0, 2.55, 0]}
          getExplosion={getHeroExplosion}
          explosionScale={2.05}
          enclosureLift={1.95}
          diagonalFan
          getHighlightedPart={getScrollHighlightedPart}
          interactive={world.station === 'inside'}
          activeSubsystem={activeSubsystem}
          onSelectSubsystem={onSelectSubsystem}
          frequency={frequency}
          soundEnabled={soundEnabled}
          isReducedMotion={world.reduced}
        />
      </group>

      <group ref={backdropTextRef}>
        <WorldText position={[0, 6.6, -15]} fontSize={5.4} color={PALETTE.bone} opacity={0.82}>
          ALPHA
        </WorldText>

        <WorldText
          position={[10.4, 5.4, -1]}
          rotation={[0, -Math.PI / 2, 0]}
          fontSize={0.78}
          color={PALETTE.sodium}
          opacity={0.75}
        >
          MONOLITH 01
        </WorldText>
      </group>

      <LightShaft
        position={[0, 4.8, 0]}
        scale={[2.2, 1.3, 2.2]}
        color={PALETTE.sodium}
        intensity={0.18}
      />

      <spotLight
        ref={keyLightRef}
        position={[4, 11, 6]}
        angle={0.55}
        penumbra={0.85}
        intensity={42}
        distance={38}
        color={PALETTE.bone}
      />
      <pointLight
        position={[4.2, 3.8, 6.4]}
        intensity={24}
        distance={22}
        color={PALETTE.bone}
      />
      <pointLight
        ref={rimLightRef}
        position={[-6, 5, -6]}
        intensity={18}
        distance={28}
        color={PALETTE.cobalt}
      />
    </group>
  );
};
