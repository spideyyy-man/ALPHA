import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { QualityTier } from '../../../world/quality';

interface SilenceTunnelProps {
  quality: QualityTier;
}

const ARCH_COUNT = 10;

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export const SilenceTunnel: React.FC<SilenceTunnelProps> = ({ quality }) => {
  const groupRef = useRef<THREE.Group>(null);
  const archGroupRef = useRef<(THREE.Mesh | null)[]>([]);
  const hoverLightRef = useRef<THREE.PointLight>(null);

  const hoverTarget = useRef(new THREE.Vector3(0, 2.2, 28));
  const hoverCurrent = useRef(new THREE.Vector3(0, 2.2, 28));
  const pulseRef = useRef({ active: false, time: 0 });

  const archData = useMemo(() => {
    return Array.from({ length: ARCH_COUNT }, (_, i) => {
      const z = 16.5 + (i / (ARCH_COUNT - 1)) * 27;
      const radius = 4.2 + Math.sin((i / ARCH_COUNT) * Math.PI) * 0.45;
      return { z, radius, phase: i * 0.42 };
    });
  }, []);

  // Crisp Mirror-Dark Interactive Floor with Acoustic Pressure Ripples
  const floorMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uHover: { value: new THREE.Vector3(0, 0, 28) },
        uPulseTime: { value: -10 },
        uInk: { value: new THREE.Color(PALETTE.ink) },
        uSodium: { value: new THREE.Color(PALETTE.sodium) },
        uCobalt: { value: new THREE.Color(PALETTE.cobalt) },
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
        uniform float uPulseTime;
        uniform vec3 uHover;
        uniform vec3 uInk;
        uniform vec3 uSodium;
        uniform vec3 uCobalt;
        varying vec3 vW;

        void main() {
          float radialHover = distance(vW.xz, uHover.xz);

          // Crisp architectural floor longitudinal reflection lines
          float trackLine = smoothstep(0.03, 0.0, abs(abs(vW.x) - 2.9));
          float ringWave = sin(radialHover * 3.4 - uTime * 3.2) * 0.5 + 0.5;
          float ripple = smoothstep(0.84, 0.99, ringWave) * exp(-radialHover * 0.16);

          // Expanding sonic wave when visitor clicks/taps the chamber floor
          float shockR = uPulseTime * 16.0;
          float shock = smoothstep(0.55, 0.0, abs(radialHover - shockR)) * exp(-uPulseTime * 1.4);

          float distPortal = abs(vW.z - 16.0);
          float portalSpill = exp(-distPortal * 0.12) * exp(-abs(vW.x) * 0.25) * 0.42;

          vec3 col = uInk * 0.9
            + mix(uCobalt, uSodium, 0.65) * (ripple * 0.7 + shock * 1.1)
            + uSodium * (trackLine * 0.45 + portalSpill);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  // Continuous Silky Lateral Wave Membranes
  const wallWaveMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uHover: { value: new THREE.Vector3(0, 2.2, 28) },
        uCobalt: { value: new THREE.Color(PALETTE.cobalt) },
        uSodium: { value: new THREE.Color(PALETTE.sodium) },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uHover;
        varying vec3 vW;
        varying float vWave;

        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          float d = distance(wp.yz, uHover.yz);
          float h = sin(wp.z * 0.32 - uTime * 1.35 + wp.y * 0.55) * 0.22
                  + sin(d * 1.6 - uTime * 2.8) * exp(-d * 0.16) * 0.34;
          wp.x += sign(wp.x) * h;
          vWave = h;
          vW = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uCobalt;
        uniform vec3 uSodium;
        uniform vec3 uHover;
        varying vec3 vW;
        varying float vWave;

        void main() {
          float filament = smoothstep(0.91, 0.995, abs(sin(vW.y * 4.4 + vWave * 3.8)));
          float dHover = distance(vW.yz, uHover.yz);
          float glow = exp(-dHover * 0.16);
          vec3 col = mix(uCobalt, uSodium, clamp(glow + vWave * 0.9, 0.0, 1.0));
          float edgeFade = smoothstep(46.0, 41.0, vW.z) * smoothstep(15.2, 19.0, vW.z);
          float alpha = (filament * 0.32 + glow * 0.24) * edgeFade;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  // Crisp Luminous Portal Aperture Ring at z = 16
  const portalMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpen: { value: 0 },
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
        uniform float uOpen;
        uniform vec3 uSodium;
        uniform vec3 uCobalt;
        varying vec2 vUv;

        void main() {
          vec2 c = (vUv - 0.5) * vec2(1.4, 1.0);
          float r = length(c);
          float aperture = mix(0.1, 0.88, uOpen);
          float rim = smoothstep(0.032, 0.0, abs(r - aperture));
          float secondary = smoothstep(0.015, 0.0, abs(r - (aperture + 0.08))) * 0.55;
          float outerFade = smoothstep(0.75, 0.22, r);
          vec3 col = mix(uSodium, uCobalt, smoothstep(0.14, 0.56, r));
          float alpha = (rim + secondary) * outerFade * (1.0 - uOpen * 0.85);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      floorMaterial.dispose();
      wallWaveMaterial.dispose();
      portalMaterial.dispose();
    };
  }, [floorMaterial, wallWaveMaterial, portalMaterial]);

  const hoverPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hitVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = world.progress;
    const isVisible = p < 0.16;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    const t = state.clock.getElapsedTime();
    const open = smoothstep(0.02, 0.1, p);

    if (!world.reduced) {
      floorMaterial.uniforms.uTime.value = t;
      wallWaveMaterial.uniforms.uTime.value = t;
      portalMaterial.uniforms.uTime.value = t;

      if (pulseRef.current.active) {
        pulseRef.current.time += dt;
        floorMaterial.uniforms.uPulseTime.value = pulseRef.current.time;
        if (pulseRef.current.time > 2.5) {
          pulseRef.current.active = false;
        }
      }

      state.raycaster.setFromCamera(state.pointer, state.camera);
      if (state.raycaster.ray.intersectPlane(hoverPlane, hitVec)) {
        hoverTarget.current.set(
          THREE.MathUtils.clamp(hitVec.x, -4.0, 4.0),
          THREE.MathUtils.clamp(state.pointer.y * 2.0 + 2.2, 0.5, 4.4),
          THREE.MathUtils.clamp(hitVec.z, 17, 42)
        );
      } else {
        hoverTarget.current.set(state.pointer.x * 3.6, state.pointer.y * 1.8 + 2.2, 28);
      }

      hoverCurrent.current.lerp(hoverTarget.current, 1 - Math.exp(-8 * dt));
    }

    floorMaterial.uniforms.uHover.value.copy(hoverCurrent.current);
    wallWaveMaterial.uniforms.uHover.value.copy(hoverCurrent.current);
    portalMaterial.uniforms.uOpen.value = open;

    if (hoverLightRef.current) {
      hoverLightRef.current.position.set(
        hoverCurrent.current.x * 0.75,
        hoverCurrent.current.y,
        hoverCurrent.current.z
      );
    }

    // Animate smooth seamless harmonic light arches organically on pointer sweep
    const kickAmp = 1 - world.audio.kickAge;
    for (let i = 0; i < ARCH_COUNT; i++) {
      const mesh = archGroupRef.current[i];
      if (!mesh) continue;
      const spec = archData[i];
      const dz = Math.abs(spec.z - hoverCurrent.current.z);
      const proximity = Math.exp(-dz * 0.22);

      if (!world.reduced) {
        const tilt = (hoverCurrent.current.x * 0.06) * proximity + Math.sin(t * 1.1 + spec.phase) * 0.025;
        const breathe = 1 + proximity * 0.065 + kickAmp * 0.04 * Math.sin(t * 5 - spec.z * 0.25);
        mesh.rotation.z = THREE.MathUtils.damp(mesh.rotation.z, tilt, 6, dt);
        mesh.scale.set(breathe, breathe, 1);
      }
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat) {
        mat.emissiveIntensity = 0.55 + proximity * 1.65 + kickAmp * 0.6;
      }
    }
  });

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    hoverTarget.current.copy(e.point);
    pulseRef.current = { active: true, time: 0 };
  };

  const arcSegments = quality === 'low' ? 40 : 64;

  return (
    <group ref={groupRef}>
      {/* Smooth Seamless Swept Harmonic Light Arches */}
      {archData.map((arch, i) => (
        <mesh
          key={i}
          ref={(el) => {
            archGroupRef.current[i] = el;
          }}
          position={[0, 0.25, arch.z]}
        >
          <torusGeometry args={[arch.radius, 0.026, 12, arcSegments, Math.PI]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? PALETTE.cobalt : PALETTE.sodium}
            emissive={i % 2 === 0 ? PALETTE.cobalt : PALETTE.sodium}
            emissiveIntensity={0.65}
            metalness={0.85}
            roughness={0.18}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Flowing Left & Right Parametric Sound-Wave Ribbons */}
      {[-4.3, 4.3].map((xPos, idx) => (
        <mesh
          key={idx}
          position={[xPos, 2.4, 31]}
          rotation={[0, Math.PI / 2, 0]}
          material={wallWaveMaterial}
        >
          <planeGeometry args={[30, 5.0, 36, 14]} />
        </mesh>
      ))}

      {/* Click & Pointer-Reactive Acoustic Ripple Deck */}
      <mesh
        position={[0, 0, 31]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={floorMaterial}
        onClick={handleFloorClick}
        receiveShadow
      >
        <planeGeometry args={[9, 30]} />
      </mesh>

      {/* Luminous Opening Portal Aperture at z=16 */}
      <mesh position={[0, 2.35, 16]} material={portalMaterial}>
        <planeGeometry args={[9.2, 5.8]} />
      </mesh>

      {/* Traveling Pointer Highlight */}
      <pointLight
        ref={hoverLightRef}
        position={[0, 2.2, 28]}
        intensity={20}
        distance={16}
        color={PALETTE.sodium}
      />

      {/* Portal Warm Spill Light connecting visually to Monolith Hall */}
      <pointLight
        position={[0, 2.6, 13]}
        intensity={34}
        distance={36}
        color={PALETTE.sodium}
      />
      <pointLight
        position={[0, 2.4, 41]}
        intensity={10}
        distance={20}
        color={PALETTE.cobalt}
      />
    </group>
  );
};
