import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { QUALITY_PRESETS, QualityTier } from '../../../world/quality';
import { local } from '../../../world/journey';
import { acousticEngine } from '../../../utils/audioEngine';
import { setWorldCursor } from '../../ui/Cursor';

interface WaveFieldProps {
  quality: QualityTier;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/**
 * PHASE 4 IMMERSIVE ENVIRONMENT: Hybrid Organic Acoustic Bass Landscape
 * - Primary subject: Continuous smooth organic wave topography displaced by slow GLSL standing/radial bass waves.
 * - Calm poised focal anchor: Single obsidian-chrome acoustic exciter sphere & restrained hairline horizon ring.
 * - Zero spinning bar arrays or competing multi-ring distractions.
 */
export const WaveField: React.FC<WaveFieldProps> = ({ quality }) => {
  const groupRef = useRef<THREE.Group>(null);
  const beaconRingRef = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);
  const orbPulseRef = useRef({ active: false, time: -10 });
  const seg = QUALITY_PRESETS[quality].terrainSegments;

  const terrainMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDrive: { value: 0.4 },
        uPanX: { value: 0 },
        uOrbPulse: { value: -10 },
        uSodium: { value: new THREE.Color(PALETTE.sodium) },
        uCobalt: { value: new THREE.Color('#3b62b8') },
        uInk: { value: new THREE.Color('#090c12') },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uDrive;
        uniform float uPanX;
        varying float vH;
        varying vec3 vW;

        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vec2 center = vec2(uPanX * 3.5, -31.0);
          float r = length(wp.xz - center);

          float radial = sin(r * 0.55 - uTime * 1.15) / (1.0 + r * 0.08);
          float swell = sin(wp.x * 0.16 + uTime * 0.45) * cos(wp.z * 0.18 - uTime * 0.35) * 0.45;
          float h = (radial * 0.95 + swell) * uDrive;

          float keepFlatCenter = smoothstep(2.2, 6.2, length(wp.xz - vec2(0.0, -31.0)));
          float keepFlatPlaza = smoothstep(11.0, 20.0, length(wp.xz - vec2(0.0, -52.0)));
          float mask = keepFlatCenter * keepFlatPlaza * (1.0 - smoothstep(-20.0, -13.0, wp.z));

          wp.y += h * mask;
          vH = h * mask;
          vW = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uDrive;
        uniform float uPanX;
        uniform float uOrbPulse;
        uniform vec3 uSodium;
        uniform vec3 uCobalt;
        uniform vec3 uInk;
        varying float vH;
        varying vec3 vW;

        float sampleFieldHeight(vec2 xz) {
          vec2 center = vec2(uPanX * 3.5, -31.0);
          float r = length(xz - center);
          float radial = sin(r * 0.55 - uTime * 1.15) / (1.0 + r * 0.08);
          float swell = sin(xz.x * 0.16 + uTime * 0.45) * cos(xz.y * 0.18 - uTime * 0.35) * 0.45;
          float h = (radial * 0.95 + swell) * uDrive;
          float keepFlatCenter = smoothstep(2.2, 6.2, length(xz - vec2(0.0, -31.0)));
          float keepFlatPlaza = smoothstep(11.0, 20.0, length(xz - vec2(0.0, -52.0)));
          float mask = keepFlatCenter * keepFlatPlaza * (1.0 - smoothstep(-20.0, -13.0, xz.y));
          return h * mask;
        }

        void main() {
          // Analytical per-pixel central-difference normal eliminates low-poly trough faceting
          float eps = 0.08;
          float hx = sampleFieldHeight(vW.xz + vec2(eps, 0.0)) - sampleFieldHeight(vW.xz - vec2(eps, 0.0));
          float hz = sampleFieldHeight(vW.xz + vec2(0.0, eps)) - sampleFieldHeight(vW.xz - vec2(0.0, eps));
          vec3 n = normalize(vec3(-hx, 2.0 * eps, -hz));

          float hExact = sampleFieldHeight(vW.xz);
          float normH = clamp(hExact * 0.52 + 0.5, 0.0, 1.0);

          vec3 keyDir = normalize(vec3(0.45, 0.72, 0.52));
          vec3 rimDir = normalize(vec3(-0.6, 0.42, -0.68));
          vec3 viewDir = normalize(cameraPosition - vW);
          vec3 halfVec = normalize(keyDir + viewDir);

          float keyDiff = max(dot(n, keyDir), 0.0);
          float rimDiff = max(dot(n, rimDir), 0.0);
          float spec = pow(max(dot(n, halfVec), 0.0), 28.0);
          float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);

          float phase = hExact * 2.2;
          float contour = smoothstep(0.935, 0.992, abs(sin(phase * 3.14159)));

          float rFromOrb = length(vW.xz - vec2(0.0, -31.0));
          float pulseFront = (uOrbPulse >= 0.0)
            ? smoothstep(1.6, 0.0, abs(rFromOrb - uOrbPulse * 14.0)) * exp(-uOrbPulse * 0.9)
            : 0.0;

          float radialFade = smoothstep(29.0, 4.0, rFromOrb);
          vec3 baseShade = mix(uInk, uInk * 1.35 + uCobalt * 0.22, rimDiff * 0.8 + fresnel * 0.35);
          vec3 warmWash = mix(uCobalt * 0.7, uSodium * 0.95, smoothstep(0.32, 0.8, normH));

          vec3 col = baseShade
            + warmWash * (keyDiff * 0.28 + contour * 0.36 + spec * 0.38) * radialFade
            + mix(uSodium, uCobalt, 0.28) * pulseFront * 0.75 * radialFade;
          gl_FragColor = vec4(mix(uInk, col, radialFade), 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      terrainMaterial.dispose();
    };
  }, [terrainMaterial]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = world.progress;
    const isVisible = p >= 0.435 && p <= 0.552;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    const t = state.clock.getElapsedTime();
    const fieldLocal = local(p, 'field');
    const scrollCurve =
      smoothstep(0.0, 0.42, fieldLocal) * (1 - 0.35 * smoothstep(0.76, 1.0, fieldLocal));
    const liveBass = world.audio.enabled ? world.audio.bass * 1.1 : 0;
    const drive = world.reduced ? 0.35 : 0.45 + scrollCurve * 0.65 + liveBass;

    if (!world.reduced) {
      terrainMaterial.uniforms.uTime.value = t;
      terrainMaterial.uniforms.uPanX.value = THREE.MathUtils.damp(
        terrainMaterial.uniforms.uPanX.value,
        state.pointer.x,
        3.5,
        dt
      );
      world.field.pan = THREE.MathUtils.clamp(state.pointer.x * 0.5, -0.5, 0.5);
    }
    terrainMaterial.uniforms.uDrive.value = drive;

    if (beaconRingRef.current && !world.reduced) {
      const s = 1 + 0.035 * Math.sin(t * 1.4) * drive;
      beaconRingRef.current.scale.set(s, s, 1);
    }

    if (orbPulseRef.current.active) {
      orbPulseRef.current.time += dt;
      terrainMaterial.uniforms.uOrbPulse.value = orbPulseRef.current.time;
      if (orbRef.current) {
        orbRef.current.position.y = 0.85 + Math.sin(Math.min(Math.PI, orbPulseRef.current.time * 2.4)) * 0.16;
      }
      if (orbPulseRef.current.time > 2.6) {
        orbPulseRef.current.active = false;
        terrainMaterial.uniforms.uOrbPulse.value = -10;
        if (orbRef.current) orbRef.current.position.y = 0.85;
      }
    }
  });

  const handleOrbClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    orbPulseRef.current = { active: true, time: 0 };
    terrainMaterial.uniforms.uOrbPulse.value = 0;
    acousticEngine.playClick(110);
  };

  return (
    <group ref={groupRef}>
      {/* Sculpted Organic Sub-Bass Landscape Basin */}
      <mesh
        position={[0, 0.01, -31]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={terrainMaterial}
      >
        <planeGeometry args={[62, 46, seg, seg]} />
      </mesh>

      {/* Poised Monolithic Obsidian-Chrome Acoustic Beacon (single clear visual focus) */}
      <group position={[0, 0, -31]}>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[2.2, 2.55, 0.24, 64]} />
          <meshPhysicalMaterial
            color="#11151e"
            metalness={0.85}
            roughness={0.22}
            clearcoat={0.5}
          />
        </mesh>

        <mesh
          ref={orbRef}
          position={[0, 0.85, 0]}
          onClick={handleOrbClick}
          onPointerOver={(e) => {
            e.stopPropagation();
            setWorldCursor('PULSE');
          }}
          onPointerOut={() => setWorldCursor(null)}
        >
          <sphereGeometry args={[0.72, 48, 36]} />
          <meshPhysicalMaterial
            color="#d8d4cb"
            metalness={0.95}
            roughness={0.1}
            clearcoat={0.8}
            envMapIntensity={1.9}
          />
        </mesh>

        <mesh ref={beaconRingRef} position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.18, 0.02, 14, 72]} />
          <meshStandardMaterial
            color={PALETTE.sodium}
            emissive={PALETTE.sodium}
            emissiveIntensity={0.95}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Continuous Basalt Ridge Stones Bridging Stereo Field into Explorer Canyon */}
      {[
        { pos: [6.4, 0.12, -31.8] as [number, number, number], size: [1.8, 0.35, 1.4] as [number, number, number], rotY: -0.2 },
        { pos: [8.8, 0.28, -32.6] as [number, number, number], size: [2.1, 0.65, 1.6] as [number, number, number], rotY: 0.15 },
        { pos: [11.2, 0.45, -33.2] as [number, number, number], size: [2.3, 0.95, 1.8] as [number, number, number], rotY: -0.32 },
        { pos: [13.5, 0.6, -33.7] as [number, number, number], size: [1.9, 1.1, 1.7] as [number, number, number], rotY: 0.12 },
        { pos: [7.6, 0.9, -28.4] as [number, number, number], size: [0.9, 1.9, 0.9] as [number, number, number], rotY: 0.25 },
        { pos: [10.4, 1.15, -37.2] as [number, number, number], size: [1.2, 2.4, 1.1] as [number, number, number], rotY: -0.4 },
      ].map((stone, idx) => (
        <mesh
          key={`bridge-stone-${idx}`}
          position={stone.pos}
          rotation={[0, stone.rotY, 0]}
        >
          <boxGeometry args={stone.size} />
          <meshStandardMaterial color="#121720" metalness={0.35} roughness={0.68} />
        </mesh>
      ))}

      {/* Soft Organic Horizon Uplighting */}
      <pointLight
        position={[0, 4.8, -31]}
        color={PALETTE.sodium}
        intensity={18}
        distance={28}
      />
      <pointLight
        position={[0, 3.5, -24]}
        color={PALETTE.cobalt}
        intensity={12}
        distance={24}
      />
    </group>
  );
};
