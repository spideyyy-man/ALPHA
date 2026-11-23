import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { QualityTier } from '../../../world/quality';
import { acousticEngine } from '../../../utils/audioEngine';
import { setWorldCursor } from '../../ui/Cursor';

interface SilenceTunnelProps {
  quality: QualityTier;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

const SKYLIGHT_COUNT = 12;
const DOMINO_PAIRS = 12;
const DOMINO_TOTAL = DOMINO_PAIRS * 2;
const PERCEPTION_BLADES = 10;

/**
 * PHASE 01: PERCEPTION -> UNFOLDING -> RIPPLE EFFECT
 * - Preserves the monumental parabolic basalt arch and Home threshold identity.
 * - A. Perception (0.00-0.065): Foreground parallax baffles, oblique optical colonnade blades,
 *      and counter-drifting subsurface reflection piers reveal unexpected architectural depth.
 * - B. Unfolding (0.065-0.13): Overhead 12-rib kinetic skylight louvers rotate open while hinged
 *      sanctuary wings and stepped threshold plinths articulate to admit warm gallery bounce light.
 * - C. Ripple Effect (0.125-0.18): A coherent physical domino wave cascades down 24 flanking
 *      acoustic monoliths, triggering staggered bay lights and floor wave illumination into Monolith Hall.
 */
export const SilenceTunnel: React.FC<SilenceTunnelProps> = ({ quality }) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);
  const portalGlowRef = useRef<THREE.PointLight>(null);
  const alcoveLightRef = useRef<THREE.PointLight>(null);
  const bayLight1Ref = useRef<THREE.PointLight>(null);
  const bayLight2Ref = useRef<THREE.PointLight>(null);
  const bayLight3Ref = useRef<THREE.PointLight>(null);
  const archRimRef = useRef<THREE.Mesh>(null);

  const mirrorPiersRef = useRef<(THREE.Mesh | null)[]>([]);
  const perceptionBladesRef = useRef<THREE.InstancedMesh>(null);
  const skylightLouversRef = useRef<THREE.InstancedMesh>(null);
  const dominoMonolithsRef = useRef<THREE.InstancedMesh>(null);
  const thresholdStepsRef = useRef<(THREE.Mesh | null)[]>([]);

  const clickPulseRef = useRef({ active: false, time: 0, origin: new THREE.Vector2(0, 26) });
  const archFlareRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const dominoColor = useMemo(() => new THREE.Color(), []);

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

  const perceptionGeo = useMemo(() => new THREE.BoxGeometry(0.14, 3.6, 0.92), []);
  const skylightGeo = useMemo(() => new THREE.BoxGeometry(8.4, 0.12, 0.72), []);
  const dominoGeo = useMemo(() => new THREE.BoxGeometry(0.32, 3.2, 0.96), []);

  // Sculpted stone floor with mirror-trench boundary + Ripple Effect propagation
  const floorMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uPerception: { value: 0 },
        uUnfolding: { value: 0 },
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
        uniform float uUnfolding;
        uniform float uRipple;
        uniform float uInteractionPulse;
        uniform vec2 uOrigin;
        uniform vec3 uInk;
        uniform vec3 uSodium;
        uniform vec3 uCobalt;
        varying vec3 vW;

        void main() {
          float mirrorRail = smoothstep(0.025, 0.0, abs(abs(vW.x) - 2.35)) * (0.18 + 0.42 * uPerception);

          // Warm zenith light slats cast onto corridor floor as overhead louvers unfold
          float louverSlats = smoothstep(0.35, 0.85, sin(vW.z * 2.1))
            * smoothstep(3.6, 0.5, abs(vW.x))
            * smoothstep(34.0, 22.0, vW.z)
            * uUnfolding * 0.16;

          // Single composed copper Ripple Effect traveling outward from portal (Scene 01C)
          float rFromPortal = length(vW.xz - vec2(0.0, 21.0));
          float rippleRadius = uRipple * 28.0;
          float scrollRipple = smoothstep(1.45, 0.0, abs(rFromPortal - rippleRadius))
            * smoothstep(0.02, 0.2, uRipple)
            * (1.0 - smoothstep(0.75, 1.0, uRipple));

          // Optional floor interaction ripple
          float rFromClick = length(vW.xz - uOrigin);
          float clickRadius = uInteractionPulse * 18.0;
          float clickWave = (uInteractionPulse >= 0.0)
            ? smoothstep(0.95, 0.0, abs(rFromClick - clickRadius)) * exp(-uInteractionPulse * 1.15)
            : 0.0;

          float thresholdWash = exp(-abs(vW.z - 20.5) * 0.14) * exp(-abs(vW.x) * 0.24) * 0.28;
          float horizonShadow = smoothstep(48.0, 26.0, vW.z)
            * smoothstep(16.0, 11.5, abs(vW.x))
            * smoothstep(2.0, 7.0, vW.z);

          vec3 col = uInk
            + uCobalt * mirrorRail
            + mix(uCobalt, uSodium, 0.45) * louverSlats
            + mix(uCobalt, uSodium, 0.72) * (scrollRipple * 0.62 + clickWave * 0.5)
            + uSodium * thresholdWash * (0.28 + 0.72 * uRipple);

          gl_FragColor = vec4(mix(vec3(0.043, 0.055, 0.075), col * (0.48 + 0.52 * horizonShadow), horizonShadow), 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      archGeometry.dispose();
      perceptionGeo.dispose();
      skylightGeo.dispose();
      dominoGeo.dispose();
      floorMaterial.dispose();
    };
  }, [archGeometry, perceptionGeo, skylightGeo, dominoGeo, floorMaterial]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = world.progress;
    const isVisible = p < 0.24;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    // Three deterministic reversible narrative phases:
    const perception = smoothstep(0.005, 0.068, p);
    const unfolding = smoothstep(0.065, 0.13, p);
    const ripple = smoothstep(0.125, 0.18, p);

    floorMaterial.uniforms.uPerception.value = perception;
    floorMaterial.uniforms.uUnfolding.value = unfolding;
    floorMaterial.uniforms.uRipple.value = ripple;

    if (!world.reduced && clickPulseRef.current.active) {
      clickPulseRef.current.time += dt;
      floorMaterial.uniforms.uInteractionPulse.value = clickPulseRef.current.time;
      if (clickPulseRef.current.time > 2.4) {
        clickPulseRef.current.active = false;
        floorMaterial.uniforms.uInteractionPulse.value = -10;
      }
    }
    if (archFlareRef.current > 0.001) {
      archFlareRef.current = THREE.MathUtils.damp(archFlareRef.current, 0, 2.2, dt);
    }

    // A. Perception: subsurface reflection markers & oblique forced-perspective colonnade blades
    for (let i = 0; i < pierPositions.length; i++) {
      const refMesh = mirrorPiersRef.current[i];
      if (!refMesh) continue;
      const base = pierPositions[i];
      const shift = world.reduced ? 0 : perception * 1.65;
      refMesh.position.z = base.z - shift;
      refMesh.scale.y = 1 + (world.reduced ? 0 : perception * 0.38);
    }

    if (perceptionBladesRef.current) {
      for (let i = 0; i < PERCEPTION_BLADES; i++) {
        const pair = Math.floor(i / 2);
        const side = i % 2 === 0 ? -1 : 1;
        const z = 36.2 - pair * 2.55;
        const x = side * (3.75 - pair * 0.08);
        // Blades start near-closed optically and pivot open symmetrically to expose hidden side depth
        const openAngle = world.reduced ? 0.55 : 0.14 + perception * 0.95;
        dummy.position.set(x, 1.8, z);
        dummy.rotation.set(0, side * openAngle, 0);
        dummy.scale.set(1, 1 + pair * 0.04, 1);
        dummy.updateMatrix();
        perceptionBladesRef.current.setMatrixAt(i, dummy.matrix);
      }
      perceptionBladesRef.current.instanceMatrix.needsUpdate = true;
    }

    // B. Unfolding: kinetic 12-rib overhead acoustic skylight louvers + stepped threshold + basalt wings
    if (skylightLouversRef.current) {
      for (let i = 0; i < SKYLIGHT_COUNT; i++) {
        const t = smoothstep(i * 0.055, i * 0.055 + 0.35, unfolding);
        const pitch = world.reduced ? 0.9 : 0.04 + t * 1.12;
        const z = 33.4 - i * 1.05;
        const lift = t * 0.28;
        dummy.position.set(0, 6.15 + lift, z);
        dummy.rotation.set(pitch, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        skylightLouversRef.current.setMatrixAt(i, dummy.matrix);
      }
      skylightLouversRef.current.instanceMatrix.needsUpdate = true;
    }

    for (let i = 0; i < thresholdStepsRef.current.length; i++) {
      const step = thresholdStepsRef.current[i];
      if (!step) continue;
      const t = smoothstep(i * 0.14, i * 0.14 + 0.55, unfolding);
      step.position.y = THREE.MathUtils.damp(step.position.y, -0.14 + t * 0.16, 6, dt);
    }

    if (leftWingRef.current && rightWingRef.current) {
      const gap = world.reduced ? 1.8 : unfolding * 2.35;
      const rot = world.reduced ? 0.35 : unfolding * 0.44;
      leftWingRef.current.position.x = THREE.MathUtils.damp(leftWingRef.current.position.x, -6.35 - gap, 6, dt);
      leftWingRef.current.rotation.y = THREE.MathUtils.damp(leftWingRef.current.rotation.y, rot, 6, dt);
      rightWingRef.current.position.x = THREE.MathUtils.damp(rightWingRef.current.position.x, 6.35 + gap, 6, dt);
      rightWingRef.current.rotation.y = THREE.MathUtils.damp(rightWingRef.current.rotation.y, -rot, 6, dt);
    }

    // C. Ripple Effect: physical domino wave across 24 flanking monoliths + 3 staggered bay lights
    if (dominoMonolithsRef.current) {
      for (let pair = 0; pair < DOMINO_PAIRS; pair++) {
        const trigger = pair / (DOMINO_PAIRS - 1);
        const latch = world.reduced ? 1 : smoothstep(trigger * 0.68, trigger * 0.68 + 0.28, ripple);
        const waveCrest = Math.exp(-Math.pow((ripple - trigger * 0.85) * 4.2, 2));
        const z = 22.8 - pair * 1.45;
        const twist = latch * 0.88;
        const heave = latch * 0.22 + waveCrest * 0.14;

        for (let s = 0; s < 2; s++) {
          const idx = pair * 2 + s;
          const side = s === 0 ? -1 : 1;
          dummy.position.set(side * (4.45 + latch * 0.32), 1.6 + heave, z);
          dummy.rotation.set(0, side * twist, side * waveCrest * 0.05);
          dummy.scale.set(1, 1 + latch * 0.12, 1);
          dummy.updateMatrix();
          dominoMonolithsRef.current.setMatrixAt(idx, dummy.matrix);

          dominoColor.set('#141923').lerp(new THREE.Color(PALETTE.sodium), waveCrest * 0.65 + latch * 0.18);
          dominoMonolithsRef.current.setColorAt(idx, dominoColor);
        }
      }
      dominoMonolithsRef.current.instanceMatrix.needsUpdate = true;
      if (dominoMonolithsRef.current.instanceColor) {
        dominoMonolithsRef.current.instanceColor.needsUpdate = true;
      }
    }

    // Lighting cascades (enhanced softly on visitor arch resonance click)
    const flare = archFlareRef.current;
    if (portalGlowRef.current) {
      portalGlowRef.current.intensity = THREE.MathUtils.damp(
        portalGlowRef.current.intensity,
        10 + unfolding * 16 + ripple * 16 + flare * 20,
        5,
        dt
      );
    }
    if (alcoveLightRef.current) {
      alcoveLightRef.current.intensity = THREE.MathUtils.damp(
        alcoveLightRef.current.intensity,
        unfolding * 24 + ripple * 10 + flare * 16,
        5,
        dt
      );
    }
    const b1 = smoothstep(0.05, 0.35, ripple);
    const b2 = smoothstep(0.32, 0.65, ripple);
    const b3 = smoothstep(0.60, 0.95, ripple);
    if (bayLight1Ref.current) bayLight1Ref.current.intensity = THREE.MathUtils.damp(bayLight1Ref.current.intensity, b1 * 26 + flare * 12, 6, dt);
    if (bayLight2Ref.current) bayLight2Ref.current.intensity = THREE.MathUtils.damp(bayLight2Ref.current.intensity, b2 * 28 + flare * 10, 6, dt);
    if (bayLight3Ref.current) bayLight3Ref.current.intensity = THREE.MathUtils.damp(bayLight3Ref.current.intensity, b3 * 30 + flare * 8, 6, dt);

    if (archRimRef.current) {
      const mat = archRimRef.current.material as THREE.MeshStandardMaterial;
      if (mat) {
        mat.emissiveIntensity = 0.05 + unfolding * 0.45 + ripple * 0.65 + flare * 1.1;
      }
    }
  });

  const triggerArchResonance = (originX: number, originZ: number) => {
    clickPulseRef.current = {
      active: true,
      time: 0,
      origin: new THREE.Vector2(originX, originZ),
    };
    floorMaterial.uniforms.uOrigin.value.set(originX, originZ);
    archFlareRef.current = 1;
    acousticEngine.playClick(330);
  };

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    triggerArchResonance(e.point.x, e.point.z);
  };

  return (
    <group ref={groupRef}>
      {/* Calm Obsidian Architectural Floor + Central Optical Mirror Channel */}
      <mesh
        position={[0, 0, 25]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={floorMaterial}
        onClick={handleFloorClick}
        receiveShadow
      >
        <planeGeometry args={[32, 46]} />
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

      {/* Foreground Asymmetric Parallax Acoustic Baffle (clear of 1440x900 hero typography, grazed at p=0.045) */}
      <mesh position={[-3.05, 2.0, 35.6]} rotation={[0, 0.14, 0]}>
        <boxGeometry args={[0.22, 4.2, 1.35]} />
        <meshStandardMaterial color="#10141c" metalness={0.62} roughness={0.38} />
      </mesh>
      <mesh position={[-2.93, 2.0, 35.6]}>
        <boxGeometry args={[0.025, 3.6, 0.04]} />
        <meshStandardMaterial color={PALETTE.sodium} emissive={PALETTE.sodium} emissiveIntensity={0.35} />
      </mesh>

      {/* Paired Acoustic Alignment Piers + Subsurface Reflection Counterparts (A. Perception) */}
      {pierPositions.map((pier, idx) => (
        <group key={`pier-${idx}`}>
          <mesh position={[pier.x, pier.h * 0.5, pier.z]}>
            <boxGeometry args={[0.16, pier.h, 0.38]} />
            <meshStandardMaterial color="#141923" metalness={0.72} roughness={0.34} />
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
              emissiveIntensity={0.32}
              metalness={0.65}
              roughness={0.4}
              transparent
              opacity={0.36}
            />
          </mesh>
        </group>
      ))}

      {/* Forced-Perspective Pivoting Optical Colonnade Blades (A. Perception) */}
      <instancedMesh ref={perceptionBladesRef} args={[perceptionGeo, undefined, PERCEPTION_BLADES]}>
        <meshStandardMaterial color="#131822" metalness={0.58} roughness={0.36} />
      </instancedMesh>

      {/* Overhead Kinetic Acoustic Skylight Vault Louvers (B. Unfolding) */}
      <instancedMesh ref={skylightLouversRef} args={[skylightGeo, undefined, SKYLIGHT_COUNT]}>
        <meshStandardMaterial color="#181e2a" metalness={0.65} roughness={0.32} />
      </instancedMesh>

      {/* Rising Threshold Stepping Slabs Inside Arch (B. Unfolding) */}
      {[22.5, 21.0, 19.5].map((z, idx) => (
        <mesh
          key={`step-${idx}`}
          ref={(el) => {
            thresholdStepsRef.current[idx] = el;
          }}
          position={[0, -0.14, z]}
        >
          <boxGeometry args={[5.8, 0.24, 1.1]} />
          <meshStandardMaterial color="#12161f" metalness={0.5} roughness={0.42} />
        </mesh>
      ))}

      {/* 24 Physical Domino Monolith Blades Lining the Hall Transition (C. Ripple Effect) */}
      <instancedMesh ref={dominoMonolithsRef} args={[dominoGeo, undefined, DOMINO_TOTAL]}>
        <meshStandardMaterial color="#ffffff" metalness={0.7} roughness={0.28} />
      </instancedMesh>

      {/* Monumental Parabolic Acoustic Monolith Arch (clickable resonance discovery) */}
      <group position={[0, 2.35, 21]}>
        <mesh
          geometry={archGeometry}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            triggerArchResonance(0, 21);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setWorldCursor('RESONATE');
          }}
          onPointerOut={() => setWorldCursor(null)}
        >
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
          <torusGeometry args={[3.55, 0.016, 12, 72, Math.PI]} />
          <meshStandardMaterial
            color={PALETTE.sodium}
            emissive={PALETTE.sodium}
            emissiveIntensity={0.45}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Revealed Hidden Side Gallery Niches behind Unfolding Wings */}
      {[-6.8, 6.8].map((nx, sideIdx) => (
        <group key={`niche-${sideIdx}`} position={[nx, 2.4, 15.5]}>
          <mesh>
            <boxGeometry args={[0.25, 5.2, 8.6]} />
            <meshStandardMaterial color="#141822" metalness={0.4} roughness={0.62} />
          </mesh>
          {[-2.8, -1.4, 0, 1.4, 2.8].map((nz, pi) => (
            <mesh key={pi} position={[sideIdx === 0 ? 0.18 : -0.18, 0, nz]}>
              <boxGeometry args={[0.14, 4.4, 0.22]} />
              <meshStandardMaterial color="#2a221c" roughness={0.65} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Articulated Basalt Acoustic Sanctuary Wings (B. Unfolding) */}
      <mesh ref={leftWingRef} position={[-6.35, 4.5, 20.6]}>
        <boxGeometry args={[10.5, 11, 1.4]} />
        <meshStandardMaterial color="#0b0e14" metalness={0.35} roughness={0.62} />
      </mesh>
      <mesh ref={rightWingRef} position={[6.35, 4.5, 20.6]}>
        <boxGeometry args={[10.5, 11, 1.4]} />
        <meshStandardMaterial color="#0b0e14" metalness={0.35} roughness={0.62} />
      </mesh>
      <mesh position={[0, 8.2, 20.6]}>
        <boxGeometry args={[28, 5.2, 1.4]} />
        <meshStandardMaterial color="#0b0e14" metalness={0.35} roughness={0.62} />
      </mesh>

      {/* Single Raking Zenith Light Grazing Arch Crown */}
      <spotLight
        position={[0, 10.5, 25.5]}
        angle={0.48}
        penumbra={0.9}
        intensity={26}
        distance={28}
        color={PALETTE.bone}
      />

      {/* Revealed Inner Alcove Light on Unfolding */}
      <pointLight
        ref={alcoveLightRef}
        position={[0, 3.8, 22.0]}
        intensity={0}
        distance={20}
        color={PALETTE.sodium}
      />

      {/* Staggered Cascade Gallery Bay Lights (C. Ripple Effect) */}
      <pointLight ref={bayLight1Ref} position={[0, 4.4, 19.0]} intensity={0} distance={14} color={PALETTE.sodium} />
      <pointLight ref={bayLight2Ref} position={[0, 4.4, 13.0]} intensity={0} distance={14} color={PALETTE.sodium} />
      <pointLight ref={bayLight3Ref} position={[0, 4.4, 7.0]} intensity={0} distance={16} color={PALETTE.bone} />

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
