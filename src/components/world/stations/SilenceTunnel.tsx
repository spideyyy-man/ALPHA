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
 * M2 PHASE 01: PERCEPTION -> UNFOLDING -> RIPPLE EFFECT
 * - Preserves monumental basalt parabolic arch + Monolith 01 silhouette identity.
 * - A. Perception (0.00-0.07): Subsurface mirror trench with parallax-shifting inverted piers creates quiet optical depth curiosity.
 * - B. Unfolding (0.07-0.13): Hinged basalt wings and threshold soffits articulate open smoothly to admit warm gallery bounce light.
 * - C. Ripple Effect (0.13-0.18): A single coherent copper light wave propagates down the threshold toward Monolith Hall.
 */
export const SilenceTunnel: React.FC<SilenceTunnelProps> = ({ quality }) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);
  const portalGlowRef = useRef<THREE.PointLight>(null);
  const alcoveLightRef = useRef<THREE.PointLight>(null);
  const archRimRef = useRef<THREE.Mesh>(null);
  const mirrorPiersRef = useRef<(THREE.Mesh | null)[]>([]);

  const clickPulseRef = useRef({ active: false, time: 0, origin: new THREE.Vector2(0, 26) });

  const pierPositions = useMemo(
    () => [
      { x: -3.25, z: 34.5, h: 2.2 },
      { x: 3.25, z: 34.5, h: 2.2 },
      { x: -3.05, z: 29.0, h: 2.6 },
      { x: 3.05, z: 29.0, h: 2.6 },
      { x: -2.85, z: 24.5, h: 3.0 },
      { x: 2.85, z: 24.5, h: 3.0 },
    ],
    []
  );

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

  // Sculpted stone floor with quiet mirror-trench boundary + Ripple Effect propagation
  const floorMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uPerception: { value: 0 },
        uRipple: { value: 0 },
        uInteractionPulse: { value: -10 },
        uOrigin: { value: new THREE.Vector2(0, 26) },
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
        uniform float uPerception;
        uniform float uRipple;
        uniform float uInteractionPulse;
        uniform vec2 uOrigin;
        uniform vec3 uInk;
        uniform vec3 uSodium;
        uniform vec3 uCobalt;
        varying vec3 vW;

        void main() {
          // Subtle perception reflection strip hairline
          float mirrorRail = smoothstep(0.025, 0.0, abs(abs(vW.x) - 2.35)) * (0.18 + 0.35 * uPerception);

          // Single composed copper Ripple Effect traveling outward from portal (Scene 01C)
          float rFromPortal = length(vW.xz - vec2(0.0, 21.0));
          float rippleRadius = uRipple * 28.0;
          float scrollRipple = smoothstep(1.3, 0.0, abs(rFromPortal - rippleRadius))
            * smoothstep(0.02, 0.2, uRipple)
            * (1.0 - smoothstep(0.75, 1.0, uRipple));

          // Optional floor interaction ripple
          float rFromClick = length(vW.xz - uOrigin);
          float clickRadius = uInteractionPulse * 18.0;
          float clickWave = (uInteractionPulse >= 0.0)
            ? smoothstep(0.95, 0.0, abs(rFromClick - clickRadius)) * exp(-uInteractionPulse * 1.15)
            : 0.0;

          float thresholdWash = exp(-abs(vW.z - 20.5) * 0.14) * exp(-abs(vW.x) * 0.24) * 0.28;
          float horizonShadow = smoothstep(48.0, 28.0, vW.z);

          vec3 col = uInk
            + uCobalt * mirrorRail
            + mix(uCobalt, uSodium, 0.72) * (scrollRipple * 0.55 + clickWave * 0.5)
            + uSodium * thresholdWash * (0.3 + 0.7 * uRipple);

          gl_FragColor = vec4(col * (0.48 + 0.52 * horizonShadow), 1.0);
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
    const isVisible = p < 0.23;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    // Three deterministic reversible narrative phases:
    const perception = smoothstep(0.005, 0.07, p);
    const unfolding = smoothstep(0.07, 0.13, p);
    const ripple = smoothstep(0.125, 0.18, p);

    floorMaterial.uniforms.uPerception.value = perception;
    floorMaterial.uniforms.uRipple.value = ripple;

    if (!world.reduced && clickPulseRef.current.active) {
      clickPulseRef.current.time += dt;
      floorMaterial.uniforms.uInteractionPulse.value = clickPulseRef.current.time;
      if (clickPulseRef.current.time > 2.4) {
        clickPulseRef.current.active = false;
        floorMaterial.uniforms.uInteractionPulse.value = -10;
      }
    }

    // A. Perception: subsurface reflection markers subtly shift optical scale/offset with gaze progress
    if (!world.reduced) {
      for (let i = 0; i < pierPositions.length; i++) {
        const refMesh = mirrorPiersRef.current[i];
        if (!refMesh) continue;
        const base = pierPositions[i];
        refMesh.position.z = base.z - perception * 1.45;
        refMesh.scale.y = 1 + perception * 0.35;
      }
    }

    // B. Unfolding: architectural sanctuary wings articulate open symmetrically
    if (leftWingRef.current && rightWingRef.current) {
      const gap = world.reduced ? 0 : unfolding * 1.95;
      const rot = world.reduced ? 0 : unfolding * 0.36;
      leftWingRef.current.position.x = THREE.MathUtils.damp(
        leftWingRef.current.position.x,
        -6.35 - gap,
        6,
        dt
      );
      leftWingRef.current.rotation.y = THREE.MathUtils.damp(
        leftWingRef.current.rotation.y,
        rot,
        6,
        dt
      );
      rightWingRef.current.position.x = THREE.MathUtils.damp(
        rightWingRef.current.position.x,
        6.35 + gap,
        6,
        dt
      );
      rightWingRef.current.rotation.y = THREE.MathUtils.damp(
        rightWingRef.current.rotation.y,
        -rot,
        6,
        dt
      );
    }

    if (portalGlowRef.current) {
      const targetI = 10 + unfolding * 16 + ripple * 14;
      portalGlowRef.current.intensity = THREE.MathUtils.damp(
        portalGlowRef.current.intensity,
        targetI,
        5,
        dt
      );
    }
    if (alcoveLightRef.current) {
      alcoveLightRef.current.intensity = THREE.MathUtils.damp(
        alcoveLightRef.current.intensity,
        unfolding * 18 + ripple * 12,
        5,
        dt
      );
    }
    if (archRimRef.current) {
      const mat = archRimRef.current.material as THREE.MeshStandardMaterial;
      if (mat) {
        mat.emissiveIntensity = 0.35 + unfolding * 0.45 + ripple * 0.55;
      }
    }
  });

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    clickPulseRef.current = {
      active: true,
      time: 0,
      origin: new THREE.Vector2(e.point.x, e.point.z),
    };
    floorMaterial.uniforms.uOrigin.value.set(e.point.x, e.point.z);
  };

  return (
    <group ref={groupRef}>
      {/* Calm Obsidian Architectural Floor + Central Optical Mirror Channel */}
      <mesh
        position={[0, 0, 30]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={floorMaterial}
        onClick={handleFloorClick}
        receiveShadow
      >
        <planeGeometry args={[28, 36]} />
      </mesh>

      {/* Subtle Semi-Reflective Mirror Depth Strip (Perception Anomaly Axis) */}
      <mesh position={[0, -0.02, 31]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.6, 22]} />
        <meshStandardMaterial
          color="#04060a"
          metalness={0.96}
          roughness={0.08}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Paired Acoustic Alignment Piers + Subsurface Reflection Counterparts (A. Perception) */}
      {pierPositions.map((pier, idx) => (
        <group key={`pier-${idx}`}>
          <mesh position={[pier.x, pier.h * 0.5, pier.z]}>
            <boxGeometry args={[0.16, pier.h, 0.38]} />
            <meshStandardMaterial
              color="#141923"
              metalness={0.72}
              roughness={0.34}
            />
          </mesh>
          <mesh
            ref={(el) => {
              mirrorPiersRef.current[idx] = el;
            }}
            position={[pier.x, -pier.h * 0.42, pier.z]}
          >
            <boxGeometry args={[0.14, pier.h * 0.78, 0.34]} />
            <meshStandardMaterial
              color="#1d273c"
              emissive="#253b6b"
              emissiveIntensity={0.28}
              metalness={0.65}
              roughness={0.4}
              transparent
              opacity={0.34}
            />
          </mesh>
        </group>
      ))}

      {/* Monumental Parabolic Acoustic Monolith Arch */}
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

        {/* Restrained Hairline Acoustic Threshold Rim */}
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

      {/* Articulated Basalt Acoustic Sanctuary Wings (B. Unfolding) */}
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

      {/* Single Raking Zenith Light Grazing Arch Crown */}
      <spotLight
        position={[0, 10.5, 25.5]}
        angle={0.45}
        penumbra={0.9}
        intensity={24}
        distance={26}
        color={PALETTE.bone}
      />

      {/* Revealed Inner Alcove Light on Unfolding */}
      <pointLight
        ref={alcoveLightRef}
        position={[0, 3.2, 19.2]}
        intensity={0}
        distance={18}
        color={PALETTE.sodium}
      />

      {/* Controlled Threshold Backlight illuminating Monolith silhouette */}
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
