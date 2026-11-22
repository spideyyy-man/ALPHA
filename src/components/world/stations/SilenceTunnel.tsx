import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { QualityTier } from '../../../world/quality';

interface SilenceTunnelProps {
  quality: QualityTier;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/**
 * PHASE 2 HERO: "The Architecture of Sound" (Hybrid Cinematic + Organic + Industrial)
 * - Scene 01 (Silence): Calm dark basalt architectural portal, single raking zenith light,
 *   subtle silhouetted Monolith visible ahead through the aperture.
 * - Scene 02 (First Vibration): A single composed organic wave ripples across the stone floor
 *   on scroll/interaction while portal shell leaves widen slightly and warm silhouette light swells.
 * - Scene 03-04: Smooth continuous camera glide through the portal toward the Monolith Hall.
 */
export const SilenceTunnel: React.FC<SilenceTunnelProps> = ({ quality }) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);
  const portalGlowRef = useRef<THREE.PointLight>(null);
  const archRimRef = useRef<THREE.Mesh>(null);

  const pulseRef = useRef({ active: false, time: 0, origin: new THREE.Vector2(0, 22) });

  // Single curved monolithic acoustic arch geometry
  const archGeometry = useMemo(() => {
    const outerRadius = 5.4;
    const innerRadius = 3.55;
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerRadius, 0, Math.PI, false);
    shape.lineTo(-innerRadius, 0);
    shape.absarc(0, 0, innerRadius, Math.PI, 0, true);
    shape.closePath();

    const extrude = new THREE.ExtrudeGeometry(shape, {
      depth: 2.2,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: quality === 'low' ? 2 : 4,
      curveSegments: quality === 'low' ? 32 : 56,
    });
    extrude.center();
    return extrude;
  }, [quality]);

  // Sculpted stone-obsidian floor with ONE calm interactive vibration wave
  const floorMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uWaveProgress: { value: 0 },
        uInteractionPulse: { value: -10 },
        uOrigin: { value: new THREE.Vector2(0, 22) },
        uInk: { value: new THREE.Color('#090c11') },
        uSodium: { value: new THREE.Color(PALETTE.sodium) },
        uCobalt: { value: new THREE.Color('#345299') },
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
        uniform float uWaveProgress;
        uniform float uInteractionPulse;
        uniform vec2 uOrigin;
        uniform vec3 uInk;
        uniform vec3 uSodium;
        uniform vec3 uCobalt;
        varying vec3 vW;

        void main() {
          float rFromPortal = length(vW.xz - vec2(0.0, 21.0));
          float rFromClick = length(vW.xz - uOrigin);

          // Single scroll-driven vibration wave traveling out from threshold (Scene 02)
          float waveRadius = uWaveProgress * 26.0;
          float scrollWave = smoothstep(1.1, 0.0, abs(rFromPortal - waveRadius))
            * smoothstep(0.02, 0.2, uWaveProgress)
            * (1.0 - smoothstep(0.7, 1.0, uWaveProgress));

          // Optional click/tap single ripple
          float clickRadius = uInteractionPulse * 18.0;
          float clickWave = (uInteractionPulse >= 0.0)
            ? smoothstep(0.95, 0.0, abs(rFromClick - clickRadius)) * exp(-uInteractionPulse * 1.15)
            : 0.0;

          // Whisper-subtle architectural reflection sheen toward threshold
          float thresholdWash = exp(-abs(vW.z - 19.0) * 0.14) * exp(-abs(vW.x) * 0.24) * 0.26;
          float horizonShadow = smoothstep(48.0, 28.0, vW.z);

          vec3 col = uInk
            + mix(uCobalt, uSodium, 0.7) * (scrollWave * 0.42 + clickWave * 0.5)
            + uSodium * thresholdWash * (0.35 + 0.65 * uWaveProgress);

          gl_FragColor = vec4(col * (0.45 + 0.55 * horizonShadow), 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      archGeometry.dispose();
      floorMaterial.dispose();
    };
  }, [archGeometry, floorMaterial]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = world.progress;
    const isVisible = p < 0.16;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    // Scene 01 (p 0..0.02): near-motionless calm.
    // Scene 02 (p 0.02..0.09): single first vibration wave + monumental portal subtly widens.
    const vibration = smoothstep(0.015, 0.085, p);
    const reveal = smoothstep(0.04, 0.12, p);

    floorMaterial.uniforms.uWaveProgress.value = vibration;

    if (!world.reduced && pulseRef.current.active) {
      pulseRef.current.time += dt;
      floorMaterial.uniforms.uInteractionPulse.value = pulseRef.current.time;
      if (pulseRef.current.time > 2.4) {
        pulseRef.current.active = false;
        floorMaterial.uniforms.uInteractionPulse.value = -10;
      }
    }

    // Primary controlled architectural transformation: monolithic acoustic portal leaves open gently
    if (leftWingRef.current && rightWingRef.current) {
      const gap = world.reduced ? 0 : vibration * 1.65;
      leftWingRef.current.position.x = THREE.MathUtils.damp(
        leftWingRef.current.position.x,
        -6.35 - gap,
        5,
        dt
      );
      rightWingRef.current.position.x = THREE.MathUtils.damp(
        rightWingRef.current.position.x,
        6.35 + gap,
        5,
        dt
      );
    }

    // Controlled threshold silhouette light swells gently as wave unlocks the room
    if (portalGlowRef.current) {
      const baseIntensity = 8 + reveal * 28;
      portalGlowRef.current.intensity = THREE.MathUtils.damp(
        portalGlowRef.current.intensity,
        baseIntensity,
        5,
        dt
      );
    }

    if (archRimRef.current) {
      const mat = archRimRef.current.material as THREE.MeshStandardMaterial;
      if (mat) {
        mat.emissiveIntensity = 0.35 + vibration * 0.85;
      }
    }
  });

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    pulseRef.current = {
      active: true,
      time: 0,
      origin: new THREE.Vector2(e.point.x, e.point.z),
    };
    floorMaterial.uniforms.uOrigin.value.set(e.point.x, e.point.z);
  };

  return (
    <group ref={groupRef}>
      {/* Calm Obsidian Architectural Stone Floor */}
      <mesh
        position={[0, 0, 30]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={floorMaterial}
        onClick={handleFloorClick}
        receiveShadow
      >
        <planeGeometry args={[28, 34]} />
      </mesh>

      {/* Primary Monumental Architectural Subject: Carved Parabolic Acoustic Monolith Arch at z = 21 */}
      <group position={[0, 2.35, 21]}>
        <mesh geometry={archGeometry} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#12161e"
            metalness={0.62}
            roughness={0.42}
            clearcoat={0.25}
            clearcoatRoughness={0.35}
          />
        </mesh>

        {/* Single Restrained Hairline Acoustic Threshold Ring hugging inner parabolic curve */}
        <mesh ref={archRimRef} position={[0, -1.38, 1.08]}>
          <torusGeometry args={[3.55, 0.014, 12, 72, Math.PI]} />
          <meshStandardMaterial
            color={PALETTE.sodium}
            emissive={PALETTE.sodium}
            emissiveIntensity={0.4}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Outer Architectural Monolith Sanctuary Walls flanking the unobstructed Parabolic Arch */}
      <mesh ref={leftWingRef} position={[-6.35, 4.5, 20.6]}>
        <boxGeometry args={[10.5, 11, 1.4]} />
        <meshStandardMaterial color="#0b0e14" metalness={0.35} roughness={0.62} />
      </mesh>
      <mesh ref={rightWingRef} position={[6.35, 4.5, 20.6]}>
        <boxGeometry args={[10.5, 11, 1.4]} />
        <meshStandardMaterial color="#0b0e14" metalness={0.35} roughness={0.62} />
      </mesh>
      <mesh position={[0, 7.6, 20.6]}>
        <boxGeometry args={[28, 6.2, 1.4]} />
        <meshStandardMaterial color="#0b0e14" metalness={0.35} roughness={0.62} />
      </mesh>

      {/* Single Raking Zenith Key Beam grazing the architectural crown */}
      <spotLight
        position={[0, 10.5, 25.5]}
        angle={0.45}
        penumbra={0.9}
        intensity={24}
        distance={26}
        color={PALETTE.bone}
      />

      {/* Controlled Warm Silhouette Backlight behind the threshold (reveals Monolith form) */}
      <pointLight
        ref={portalGlowRef}
        position={[0, 2.4, 12]}
        intensity={10}
        distance={32}
        color={PALETTE.sodium}
      />
    </group>
  );
};
