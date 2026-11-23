import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { SpeakerLite } from '../SpeakerLite';
import { BlobShadow } from '../BlobShadow';

const BOOK_COLORS = ['#9b4c3a', '#354d63', '#c8a878', '#2a2e36', '#5e6b52', '#8f6c4e'];

/**
 * PHASE 02: THE WORLD THROUGH YOU
 * Four deeply layered, architecturally framed human habitats positioned along a
 * continuous spatial loop outside Soundstage (z=-31), Sound Plaza (z=-52), and Studio (z=-72).
 * Each space combines foreground parallax, rich lived-in props, warm/cool lighting contrast,
 * architectural or natural background depth, connecting paths, and real ALPHA products.
 */
export const PersonaWorlds: React.FC = () => {
  const explorerGroupRef = useRef<THREE.Group>(null);
  const creatorGroupRef = useRef<THREE.Group>(null);
  const socialGroupRef = useRef<THREE.Group>(null);
  const sanctuaryGroupRef = useRef<THREE.Group>(null);

  const turntablePlatterRef = useRef<THREE.Group>(null);
  const fireGlowRef = useRef<THREE.PointLight>(null);
  const booksInstancedRef = useRef<THREE.InstancedMesh>(null);
  const skylineInstancedRef = useRef<THREE.InstancedMesh>(null);
  const pergolaSlatsRef = useRef<THREE.InstancedMesh>(null);
  const canyonRocksRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const screenWashMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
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
        varying vec2 vUv;
        void main() {
          vec2 c = vUv - 0.5;
          float r = length(c * vec2(1.0, 1.4));
          float drift = sin(vUv.x * 3.1 + uTime * 0.4) * cos(vUv.y * 2.4 - uTime * 0.25) * 0.08;
          vec3 deep = vec3(0.06, 0.09, 0.15);
          vec3 silver = vec3(0.32, 0.44, 0.65);
          vec3 warm = vec3(0.55, 0.36, 0.2);
          float vignette = smoothstep(0.75, 0.12, r);
          vec3 col = mix(deep, mix(silver, warm, clamp(vUv.x * 0.6 + drift, 0.0, 1.0)), vignette * 0.72);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  // Static instanced layouts (canyon boulders, library books, rooftop pergola slats, city skyline)
  useEffect(() => {
    if (canyonRocksRef.current) {
      const rocks = [
        [-4.2, 0.55, -2.8, 2.2, 1.4, 1.9, 0.2],
        [-2.2, 0.95, -4.6, 2.8, 2.3, 2.2, -0.3],
        [1.2, 1.2, -5.2, 3.2, 2.8, 2.4, 0.4],
        [4.1, 0.75, -3.6, 2.4, 1.7, 2.1, -0.25],
        [-5.6, 0.4, 0.6, 1.8, 0.95, 1.5, 0.5],
        [5.4, 0.45, 0.9, 1.9, 1.0, 1.6, -0.45],
        [-3.6, 1.85, -7.8, 4.2, 3.8, 2.8, 0.15],
        [3.4, 2.1, -8.4, 4.6, 4.4, 3.0, -0.2],
      ];
      rocks.forEach(([x, y, z, sx, sy, sz, ry], idx) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(0.08, ry, -0.05);
        dummy.scale.set(sx, sy, sz);
        dummy.updateMatrix();
        canyonRocksRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      canyonRocksRef.current.instanceMatrix.needsUpdate = true;
    }

    if (booksInstancedRef.current) {
      for (let i = 0; i < 36; i++) {
        const shelf = Math.floor(i / 12);
        const col = i % 12;
        const h = 0.28 + ((i * 7) % 5) * 0.032;
        const z = -1.65 + col * 0.29;
        const y = 0.85 + shelf * 0.72 + h * 0.5;
        dummy.position.set(4.12, y, z);
        dummy.rotation.set(0, 0, col === 11 ? 0.14 : 0);
        dummy.scale.set(0.24, h, 0.065 + (col % 3) * 0.015);
        dummy.updateMatrix();
        booksInstancedRef.current.setMatrixAt(i, dummy.matrix);
        tmpColor.set(BOOK_COLORS[i % BOOK_COLORS.length]);
        booksInstancedRef.current.setColorAt(i, tmpColor);
      }
      booksInstancedRef.current.instanceMatrix.needsUpdate = true;
      if (booksInstancedRef.current.instanceColor) {
        booksInstancedRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (pergolaSlatsRef.current) {
      for (let i = 0; i < 11; i++) {
        dummy.position.set(0, 3.38, -3.5 + i * 0.7);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(9.4, 0.08, 0.12);
        dummy.updateMatrix();
        pergolaSlatsRef.current.setMatrixAt(i, dummy.matrix);
      }
      pergolaSlatsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (skylineInstancedRef.current) {
      const towers = 16;
      for (let i = 0; i < towers; i++) {
        const angle = -0.35 + (i / towers) * Math.PI * 1.45;
        const rad = 14.5 + (i % 3) * 2.6;
        const h = 9.0 + ((i * 13) % 7) * 1.6;
        dummy.position.set(Math.cos(angle) * rad, h * 0.5 - 6.2, Math.sin(angle) * rad - 2.0);
        dummy.rotation.set(0, -angle, 0);
        dummy.scale.set(2.4 + (i % 2) * 1.1, h, 2.4);
        dummy.updateMatrix();
        skylineInstancedRef.current.setMatrixAt(i, dummy.matrix);
      }
      skylineInstancedRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [dummy, tmpColor]);

  useEffect(() => {
    return () => {
      screenWashMaterial.dispose();
    };
  }, [screenWashMaterial]);

  useFrame((state) => {
    const p = world.progress;
    const t = state.clock.getElapsedTime();

    const showExplorer = p >= 0.49 && p <= 0.625;
    const showCreator = p >= 0.55 && p <= 0.685;
    const showSocial = p >= 0.61 && p <= 0.745;
    const showSanctuary = p >= 0.67 && p <= 0.81;

    if (explorerGroupRef.current) explorerGroupRef.current.visible = showExplorer;
    if (creatorGroupRef.current) creatorGroupRef.current.visible = showCreator;
    if (socialGroupRef.current) socialGroupRef.current.visible = showSocial;
    if (sanctuaryGroupRef.current) sanctuaryGroupRef.current.visible = showSanctuary;

    if (showCreator && turntablePlatterRef.current && !world.reduced) {
      turntablePlatterRef.current.rotation.y = t * 1.1;
    }

    if (showSocial && fireGlowRef.current && !world.reduced) {
      fireGlowRef.current.intensity = 15 + Math.sin(t * 3.2) * 2.4 + Math.cos(t * 5.1) * 1.1;
    }

    if (showSanctuary && !world.reduced) {
      screenWashMaterial.uniforms.uTime.value = t;
    }
  });

  return (
    <group>
      {/* =================================================================== */}
      {/* WORLD 01 — THE EXPLORER: Coastal Trail Overlook & Shelter Camp       */}
      {/* Center: [18, 0, -34]                                                */}
      {/* =================================================================== */}
      <group ref={explorerGroupRef} position={[18, 0, -34]} rotation={[0, -0.35, 0]}>
        {/* Wet Coastal Slate Overlook Ledge + Stepped Shelf */}
        <mesh position={[0, 0.14, 0]} receiveShadow>
          <cylinderGeometry args={[6.4, 7.1, 0.28, 36]} />
          <meshStandardMaterial color="#131922" roughness={0.26} metalness={0.38} />
        </mesh>
        <mesh position={[-1.4, 0.42, -1.8]}>
          <boxGeometry args={[4.6, 0.32, 3.0]} />
          <meshStandardMaterial color="#19212c" roughness={0.42} metalness={0.25} />
        </mesh>

        {/* Surrounding Canyon Ridge Boulders & Distant Coastal Cliffs */}
        <instancedMesh ref={canyonRocksRef} args={[undefined, undefined, 8]}>
          <dodecahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial color="#151b24" roughness={0.86} metalness={0.14} />
        </instancedMesh>

        {/* Open-Sided Timber Trail Canopy Overlook Roof + Corner Posts */}
        <group position={[0, 0.28, -1.6]}>
          {[-2.4, 2.4].map((px, i) => (
            <mesh key={`exp-post-${i}`} position={[px, 1.45, -1.2]}>
              <boxGeometry args={[0.18, 2.9, 0.18]} />
              <meshStandardMaterial color="#2f251c" roughness={0.84} />
            </mesh>
          ))}
          <mesh position={[0, 2.95, 0.2]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[5.8, 0.12, 3.6]} />
            <meshStandardMaterial color="#251d16" roughness={0.8} />
          </mesh>
        </group>

        {/* Stacked Split Firewood beside Hearth Rock */}
        <group position={[-2.6, 0.42, -0.8]}>
          {[0, 0.12, 0.24].map((ly, li) => (
            <mesh key={`log-${li}`} position={[li * 0.08 - 0.08, ly, 0]} rotation={[0, 0.3, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.065, 0.56, 10]} />
              <meshStandardMaterial color="#463324" roughness={0.92} />
            </mesh>
          ))}
        </group>

        {/* Timber Path Stones Linking Outward Toward Creator Loft */}
        {[
          [5.2, 0.1, -1.2],
          [7.4, 0.18, -2.0],
          [9.6, 0.26, -2.8],
        ].map(([sx, sy, sz], idx) => (
          <mesh key={`trail-step-${idx}`} position={[sx, sy, sz]} rotation={[0, -0.35 + idx * 0.12, 0]}>
            <boxGeometry args={[1.65, 0.2, 1.25]} />
            <meshStandardMaterial color="#181f29" roughness={0.72} metalness={0.18} />
          </mesh>
        ))}

        {/* Weathered Timber Camp Trail Table & Bench */}
        <group position={[0, 0.28, 0]}>
          {[-1.35, 1.35].map((lx, idx) => (
            <mesh key={idx} position={[lx, 0.36, 0]}>
              <boxGeometry args={[0.14, 0.72, 1.15]} />
              <meshStandardMaterial color="#2c241d" roughness={0.85} />
            </mesh>
          ))}
          <mesh position={[0, 0.76, 0]} receiveShadow>
            <boxGeometry args={[3.4, 0.1, 1.35]} />
            <meshStandardMaterial color="#42352a" roughness={0.48} metalness={0.12} />
          </mesh>

          {/* Topographic Trail Map Unfolded + River Stone Weight */}
          <mesh position={[-0.78, 0.82, 0.15]} rotation={[-Math.PI / 2, 0, 0.18]}>
            <planeGeometry args={[1.05, 0.72]} />
            <meshStandardMaterial color="#dcd4c4" roughness={0.78} />
          </mesh>
          <mesh position={[-1.12, 0.86, -0.08]}>
            <dodecahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial color="#3c424c" roughness={0.85} />
          </mesh>

          {/* Lit Hurricane Camp Lantern casting warm amber pool */}
          <group position={[-1.25, 0.81, -0.34]}>
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.11, 0.13, 0.1, 16]} />
              <meshStandardMaterial color="#2b2621" metalness={0.8} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.24, 16]} />
              <meshStandardMaterial
                color={PALETTE.sodium}
                emissive={PALETTE.sodium}
                emissiveIntensity={2.2}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.37, 0]}>
              <cylinderGeometry args={[0.06, 0.11, 0.06, 16]} />
              <meshStandardMaterial color="#2b2621" metalness={0.8} roughness={0.35} />
            </mesh>
            <pointLight position={[0, 0.45, 0]} color={PALETTE.sodium} intensity={15} distance={10} />
          </group>

          {/* Insulated Steel Trail Thermos & Enamel Camp Mug */}
          <mesh position={[-0.22, 0.99, -0.22]}>
            <cylinderGeometry args={[0.07, 0.075, 0.34, 18]} />
            <meshStandardMaterial color="#707882" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh position={[-0.04, 0.88, 0.18]}>
            <cylinderGeometry args={[0.06, 0.055, 0.13, 18]} />
            <meshStandardMaterial color="#d9d1c5" roughness={0.5} />
          </mesh>

          {/* Coiled Trail Rope + Expedition Pack */}
          <mesh position={[1.15, 0.84, -0.28]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.2, 0.036, 12, 24]} />
            <meshStandardMaterial color="#8d5634" roughness={0.9} />
          </mesh>
          <mesh position={[1.38, 0.28, 0.45]} rotation={[0.15, -0.4, 0]}>
            <boxGeometry args={[0.52, 0.65, 0.32]} />
            <meshStandardMaterial color="#384036" roughness={0.88} />
          </mesh>

          {/* REAL ALPHA PRODUCT: ALPHA Nomad Pro ($229, IP67 Olive) */}
          <group position={[0.48, 0.81, 0.08]} rotation={[0, -0.28, 0]}>
            <BlobShadow position={[0, 0.01, 0]} size={0.85} opacity={0.55} />
            <SpeakerLite
              productId="alpha-nomad-pro"
              formFactor="portable"
              finish="olive"
              scale={0.7}
              highlight={0.35}
            />
          </group>

          {/* Companion ALPHA Pulse Go ($129, Signal Vermilion) */}
          <group position={[1.38, 0.81, 0.24]} rotation={[0, -0.5, 0]}>
            <SpeakerLite
              productId="alpha-pulse-mini"
              formFactor="portable"
              finish="vermilion"
              scale={0.46}
              highlight={0.25}
            />
          </group>
        </group>

        <pointLight position={[-3.5, 5.2, -3.5]} color={PALETTE.cobalt} intensity={16} distance={20} />
      </group>

      {/* =================================================================== */}
      {/* WORLD 02 — THE CREATOR: Enclosed Listening & Drafting Loft           */}
      {/* Center: [34, 0, -42]                                                */}
      {/* =================================================================== */}
      <group ref={creatorGroupRef} position={[34, 0, -42]} rotation={[0, -1.1, 0]}>
        {/* Timber Studio Floor Plate + Architectural Rug */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[9.0, 0.16, 7.2]} />
          <meshStandardMaterial color="#181310" roughness={0.55} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.165, 0.3]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.4, 3.6]} />
          <meshStandardMaterial color="#252126" roughness={0.94} />
        </mesh>

        {/* Slatted Walnut Acoustic Rear Wall */}
        <group position={[0, 2.2, -2.9]}>
          <mesh position={[0, 0, -0.08]}>
            <boxGeometry args={[8.8, 4.3, 0.14]} />
            <meshStandardMaterial color="#110e0c" roughness={0.8} />
          </mesh>
          {Array.from({ length: 19 }, (_, idx) => (
            <mesh key={idx} position={[-3.6 + idx * 0.4, 0, 0.02]}>
              <boxGeometry args={[0.14, 4.1, 0.12]} />
              <meshStandardMaterial color="#4a3120" roughness={0.62} metalness={0.08} />
            </mesh>
          ))}
        </group>

        {/* Left Industrial Mullioned Window Wall Admitting Cool Twilight */}
        <group position={[-4.35, 2.25, -0.1]}>
          <mesh>
            <boxGeometry args={[0.14, 4.3, 5.8]} />
            <meshStandardMaterial color="#161b24" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0.04, 0.1, 0]}>
            <boxGeometry args={[0.04, 3.3, 4.4]} />
            <meshStandardMaterial color="#3c5a8a" emissive="#2a4470" emissiveIntensity={0.45} roughness={0.2} />
          </mesh>
          <pointLight position={[1.2, 0.4, 0]} color="#6f97d4" intensity={14} distance={10} />
        </group>

        {/* Right Walnut Library Bookcase Wall with Books & LP Collection */}
        <group position={[4.35, 2.25, -0.1]}>
          <mesh>
            <boxGeometry args={[0.2, 4.3, 5.8]} />
            <meshStandardMaterial color="#17120e" roughness={0.78} />
          </mesh>
          {[0.8, 1.52, 2.24].map((sy, si) => (
            <mesh key={`shelf-${si}`} position={[-0.22, sy - 2.25, 0]}>
              <boxGeometry args={[0.42, 0.05, 4.2]} />
              <meshStandardMaterial color="#4a3120" roughness={0.55} />
            </mesh>
          ))}
        </group>
        <instancedMesh ref={booksInstancedRef} args={[undefined, undefined, 36]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.72} />
        </instancedMesh>

        {/* Coffered Timber Ceiling Beams & Studio Pendant */}
        <group position={[0, 4.3, -0.2]}>
          {[-1.8, 0, 1.8].map((bz, bi) => (
            <mesh key={`beam-${bi}`} position={[0, 0, bz]}>
              <boxGeometry args={[8.8, 0.18, 0.22]} />
              <meshStandardMaterial color="#1b1511" roughness={0.68} />
            </mesh>
          ))}
        </group>

        {/* Pushed-Back Architect Stool (evidence someone just stood up) */}
        <group position={[-0.35, 0.16, 1.25]} rotation={[0, 0.38, 0]}>
          <mesh position={[0, 0.26, 0]}>
            <cylinderGeometry args={[0.04, 0.22, 0.52, 16]} />
            <meshStandardMaterial color="#1c2026" metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.54, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.08, 22]} />
            <meshStandardMaterial color="#3c2a1e" roughness={0.72} />
          </mesh>
        </group>

        {/* Creator's Heavy Walnut Studio Desk */}
        <group position={[0, 0.16, 0]}>
          {[-2.2, 2.2].map((dx, i) => (
            <mesh key={i} position={[dx, 0.45, 0]}>
              <boxGeometry args={[0.12, 0.9, 1.35]} />
              <meshStandardMaterial color="#15171c" metalness={0.7} roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 0.94, 0]} receiveShadow>
            <boxGeometry args={[5.1, 0.1, 1.65]} />
            <meshStandardMaterial color="#482f1f" roughness={0.5} metalness={0.1} />
          </mesh>

          {/* Active Walnut-Plinth Turntable with Spinning Vinyl Record */}
          <group position={[0, 1.04, 0.06]}>
            <mesh>
              <boxGeometry args={[1.05, 0.09, 0.82]} />
              <meshStandardMaterial color="#3b2618" roughness={0.42} metalness={0.12} />
            </mesh>
            <group ref={turntablePlatterRef} position={[-0.08, 0.06, 0]}>
              <mesh>
                <cylinderGeometry args={[0.34, 0.34, 0.02, 32]} />
                <meshStandardMaterial color="#0b0c0f" roughness={0.18} metalness={0.55} />
              </mesh>
              <mesh position={[0, 0.012, 0]}>
                <cylinderGeometry args={[0.11, 0.11, 0.005, 24]} />
                <meshStandardMaterial color={PALETTE.sodium} roughness={0.4} />
              </mesh>
            </group>
            <mesh position={[0.34, 0.08, 0.18]} rotation={[0, -0.42, 0]}>
              <boxGeometry args={[0.02, 0.02, 0.46]} />
              <meshStandardMaterial color="#d4a359" metalness={0.92} roughness={0.2} />
            </mesh>
          </group>

          {/* Sketchbook, Studio Headphones & Espresso Cup */}
          <mesh position={[0.92, 1.0, 0.34]} rotation={[-Math.PI / 2, 0, -0.14]}>
            <planeGeometry args={[0.68, 0.48]} />
            <meshStandardMaterial color="#efe8dc" roughness={0.82} />
          </mesh>
          <mesh position={[0.68, 1.05, -0.25]}>
            <cylinderGeometry args={[0.05, 0.042, 0.09, 18]} />
            <meshStandardMaterial color="#ded7cb" roughness={0.35} />
          </mesh>
          <mesh position={[-0.85, 1.02, 0.42]} rotation={[Math.PI / 2, 0, 0.4]}>
            <torusGeometry args={[0.11, 0.022, 10, 20, Math.PI * 1.3]} />
            <meshStandardMaterial color="#1f2329" metalness={0.75} roughness={0.35} />
          </mesh>

          {/* Brushed Brass Architect Task Lamp */}
          <group position={[-0.88, 0.99, -0.45]}>
            <mesh position={[0, 0.25, 0]} rotation={[0.18, 0.35, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.55, 10]} />
              <meshStandardMaterial color="#1f2228" metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[0.12, 0.52, 0.15]} rotation={[0.45, 0, -0.2]}>
              <coneGeometry args={[0.14, 0.18, 18]} />
              <meshStandardMaterial color="#c9964a" metalness={0.88} roughness={0.22} />
            </mesh>
            <pointLight position={[0.18, 0.44, 0.22]} color="#ffbe6e" intensity={18} distance={10} />
          </group>

          {/* Vinyl Jacket Crate */}
          <mesh position={[-1.95, 0.34, 0.45]} rotation={[0, 0.2, 0]}>
            <boxGeometry args={[0.65, 0.52, 0.55]} />
            <meshStandardMaterial color="#3c281c" roughness={0.78} />
          </mesh>

          {/* REAL ALPHA PRODUCT: Matched L/R ALPHA Reference Duo ($1,149) + Magnetic Iso-Docks ($79) */}
          {[-1.52, 1.52].map((sx, idx) => (
            <group
              key={idx}
              position={[sx, 0.99, -0.08]}
              rotation={[0, sx < 0 ? 0.22 : -0.22, 0]}
            >
              <SpeakerLite
                productId="alpha-iso-dock"
                formFactor="portable"
                finish="titanium"
                scale={0.72}
                isAccessory
              />
              <group position={[0, 0.09, 0]}>
                <SpeakerLite
                  productId="alpha-monolith-01"
                  formFactor="monolith"
                  finish="brass"
                  scale={0.68}
                  highlight={0.25}
                />
              </group>
            </group>
          ))}
        </group>

        <pointLight position={[0, 4.0, 2.2]} color={PALETTE.bone} intensity={14} distance={16} />
      </group>

      {/* =================================================================== */}
      {/* WORLD 03 — THE SOCIAL ONE: Twilight Rooftop Pergola & Skyline       */}
      {/* Center: [30, 0, -58]                                                */}
      {/* =================================================================== */}
      <group ref={socialGroupRef} position={[30, 0, -58]} rotation={[0, -2.0, 0]}>
        {/* Concrete Rooftop Terrace Slab */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[10.8, 0.16, 9.2]} />
          <meshStandardMaterial color="#171b24" roughness={0.62} metalness={0.22} />
        </mesh>

        {/* Surrounding Twilight City Skyline Silhouette */}
        <instancedMesh ref={skylineInstancedRef} args={[undefined, undefined, 16]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#0b0e15" roughness={0.85} metalness={0.25} />
        </instancedMesh>

        {/* Overhead Cedar Pergola Frame + 11 Slats + 6 Warm Pendant Globes */}
        {[
          [-4.7, -3.9],
          [4.7, -3.9],
          [-4.7, 3.9],
          [4.7, 3.9],
        ].map(([px, pz], idx) => (
          <mesh key={`perg-post-${idx}`} position={[px, 1.75, pz]}>
            <boxGeometry args={[0.2, 3.3, 0.2]} />
            <meshStandardMaterial color="#2c2219" roughness={0.78} />
          </mesh>
        ))}
        <instancedMesh ref={pergolaSlatsRef} args={[undefined, undefined, 11]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#34281e" roughness={0.76} />
        </instancedMesh>
        {[-2.8, 0, 2.8].map((gx, gi) => (
          <mesh key={`globe-${gi}`} position={[gx, 3.16, -0.4]}>
            <sphereGeometry args={[0.11, 12, 10]} />
            <meshStandardMaterial color={PALETTE.sodium} emissive={PALETTE.sodium} emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
        ))}

        {/* Glass & Steel Terrace Balustrade along Back Rim */}
        <group position={[0, 0.72, -4.4]}>
          <mesh>
            <boxGeometry args={[10.4, 0.95, 0.05]} />
            <meshStandardMaterial color="#1b263b" transparent opacity={0.34} metalness={0.85} roughness={0.12} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[10.5, 0.05, 0.08]} />
            <meshStandardMaterial color="#272d38" metalness={0.85} roughness={0.3} />
          </mesh>
        </group>

        {/* Sunken Travertine Fire-Bowl with Live Warm Ember Glow */}
        <group position={[-0.9, 0.22, 0.45]}>
          <mesh>
            <cylinderGeometry args={[0.92, 0.78, 0.34, 28]} />
            <meshStandardMaterial color="#2a2d34" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.52, 0.08, 10, 24]} />
            <meshStandardMaterial
              color="#ff7a2e"
              emissive="#ff6b22"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
          <pointLight ref={fireGlowRef} position={[0, 0.65, 0]} color="#ff853d" intensity={15} distance={14} />
        </group>

        {/* Primary Lounge Sofa facing Fire-Bowl */}
        <group position={[-2.5, 0.36, -1.55]} rotation={[0, 0.35, 0]}>
          <mesh>
            <boxGeometry args={[2.8, 0.4, 1.0]} />
            <meshStandardMaterial color="#3c342e" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.32, -0.35]}>
            <boxGeometry args={[2.8, 0.42, 0.32]} />
            <meshStandardMaterial color="#c8bfb2" roughness={0.9} />
          </mesh>
          <mesh position={[0.75, 0.34, 0.12]} rotation={[0.1, 0.2, 0.15]}>
            <boxGeometry args={[0.72, 0.12, 0.75]} />
            <meshStandardMaterial color="#8f4c36" roughness={0.92} />
          </mesh>
        </group>

        {/* Secondary Lounge Bench & Cocktail Side Table (visible during 360° far orbit) */}
        <group position={[1.45, 0.34, 2.15]} rotation={[0, -0.38, 0]}>
          <mesh>
            <boxGeometry args={[2.4, 0.38, 0.92]} />
            <meshStandardMaterial color="#36302b" roughness={0.84} />
          </mesh>
          <mesh position={[-1.4, 0.02, -0.4]}>
            <cylinderGeometry args={[0.38, 0.34, 0.36, 18]} />
            <meshStandardMaterial color="#252830" roughness={0.62} />
          </mesh>
          <mesh position={[-1.4, 0.25, -0.4]}>
            <cylinderGeometry args={[0.04, 0.036, 0.1, 14]} />
            <meshStandardMaterial color="#a6c4e0" transparent opacity={0.6} roughness={0.1} />
          </mesh>
        </group>

        {/* Compact Portable DJ Controller Booth + Beverage Tumblers */}
        <group position={[1.15, 0.16, -1.5]}>
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[1.65, 0.96, 0.72]} />
            <meshStandardMaterial color="#1f242e" roughness={0.5} metalness={0.35} />
          </mesh>
          <mesh position={[-0.36, 0.98, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.02, 24]} />
            <meshStandardMaterial color="#101216" metalness={0.8} roughness={0.22} />
          </mesh>
          <mesh position={[0.36, 0.98, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.02, 24]} />
            <meshStandardMaterial color="#101216" metalness={0.8} roughness={0.22} />
          </mesh>
          {[0.62, 0.76].map((gx, gi) => (
            <mesh key={gi} position={[gx, 1.03, 0.22]}>
              <cylinderGeometry args={[0.04, 0.036, 0.11, 14]} />
              <meshStandardMaterial color="#9db8d4" transparent opacity={0.55} roughness={0.12} />
            </mesh>
          ))}
        </group>

        {/* REAL ALPHA PRODUCT: ALPHA Titan 800 ($849, 800W Party Tower) */}
        <group position={[2.5, 0.16, -1.05]} rotation={[0, -0.45, 0]}>
          <BlobShadow position={[0, 0.01, 0]} size={1.6} opacity={0.6} />
          <SpeakerLite
            productId="alpha-titan-800"
            formFactor="party"
            finish="carbon"
            scale={1.08}
            highlight={0.45}
          />
        </group>

        <pointLight position={[2.5, 4.8, 2.5]} color={PALETTE.cobalt} intensity={15} distance={20} />
      </group>

      {/* =================================================================== */}
      {/* WORLD 04 — THE SANCTUARY BUILDER: Enclosed Home Cinema Sanctuary    */}
      {/* Center: [16, 0, -64]                                                */}
      {/* =================================================================== */}
      <group ref={sanctuaryGroupRef} position={[16, 0, -64]} rotation={[0, -2.55, 0]}>
        {/* Timber Floor Base + Textured Boucle Rug */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[9.8, 0.16, 8.2]} />
          <meshStandardMaterial color="#18161a" roughness={0.55} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.17, 0.85]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.4, 4.0]} />
          <meshStandardMaterial color="#27242a" roughness={0.94} />
        </mesh>

        {/* Architectural Projection Screen Wall + Live Soft Film Glow */}
        <mesh position={[0, 2.45, -2.9]}>
          <boxGeometry args={[8.4, 4.6, 0.24]} />
          <meshStandardMaterial color="#101218" roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.75, -2.76]} material={screenWashMaterial}>
          <planeGeometry args={[5.5, 2.4]} />
        </mesh>

        {/* Right Slatted Timber Sanctuary Side Wall + Sconce Accent */}
        <group position={[4.55, 2.35, -0.2]}>
          <mesh>
            <boxGeometry args={[0.18, 4.4, 5.4]} />
            <meshStandardMaterial color="#131015" roughness={0.82} />
          </mesh>
          <mesh position={[-0.14, 0.25, -0.8]}>
            <boxGeometry args={[0.08, 0.65, 0.12]} />
            <meshStandardMaterial color={PALETTE.sodium} emissive={PALETTE.sodium} emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
        </group>

        {/* Open Gallery Entry Column on Left Rear (keeps 0.72 camera ray clean) */}
        <mesh position={[-4.55, 2.35, -1.8]}>
          <boxGeometry args={[0.35, 4.4, 2.2]} />
          <meshStandardMaterial color="#131015" roughness={0.82} />
        </mesh>

        {/* Coffered Acoustic Timber Ceiling Beams */}
        <group position={[0, 4.55, -0.4]}>
          {[-2.0, 0, 2.0].map((bz, bi) => (
            <mesh key={`sanc-beam-${bi}`} position={[0, 0, bz]}>
              <boxGeometry args={[9.4, 0.18, 0.24]} />
              <meshStandardMaterial color="#1d1814" roughness={0.7} />
            </mesh>
          ))}
        </group>

        {/* Sculptural Brass Reading Floor Lamp beside Sofa */}
        <group position={[3.35, 0.16, 1.85]}>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.24, 0.26, 0.06, 20]} />
            <meshStandardMaterial color="#2a221c" metalness={0.82} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.02, 0.025, 2.05, 10]} />
            <meshStandardMaterial color="#c9964a" metalness={0.88} roughness={0.24} />
          </mesh>
          <mesh position={[-0.22, 1.98, 0]} rotation={[0, 0, 0.25]}>
            <coneGeometry args={[0.2, 0.22, 18]} />
            <meshStandardMaterial color="#e6d9c5" emissive={PALETTE.sodium} emissiveIntensity={0.85} roughness={0.45} />
          </mesh>
        </group>

        {/* Fluted Oak Media Credenza */}
        <mesh position={[0, 0.56, -2.2]} receiveShadow>
          <boxGeometry args={[4.8, 0.72, 0.78]} />
          <meshStandardMaterial color="#422f22" roughness={0.58} metalness={0.1} />
        </mesh>

        {/* Deep Boucle Living Sofa & Cushions + Coffee Table with Open Book & Teapot */}
        <group position={[0, 0.36, 1.85]}>
          <mesh>
            <boxGeometry args={[4.2, 0.42, 1.25]} />
            <meshStandardMaterial color="#d2c9bc" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.42, 0.48]}>
            <boxGeometry args={[4.2, 0.52, 0.32]} />
            <meshStandardMaterial color="#c4bbb0" roughness={0.92} />
          </mesh>
          <mesh position={[-1.25, 0.34, 0.15]} rotation={[0.15, 0.2, 0.1]}>
            <boxGeometry args={[0.62, 0.24, 0.52]} />
            <meshStandardMaterial color="#6e5440" roughness={0.9} />
          </mesh>
        </group>

        {/* Angled Accent Lounge Chair */}
        <group position={[-3.05, 0.34, 0.45]} rotation={[0, 0.72, 0]}>
          <mesh>
            <boxGeometry args={[0.92, 0.36, 0.88]} />
            <meshStandardMaterial color="#6e5440" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.36, -0.34]}>
            <boxGeometry args={[0.92, 0.46, 0.2]} />
            <meshStandardMaterial color="#5e4635" roughness={0.88} />
          </mesh>
        </group>

        <group position={[0, 0.34, -0.05]}>
          <mesh>
            <boxGeometry args={[2.1, 0.34, 0.96]} />
            <meshStandardMaterial color="#252220" roughness={0.48} metalness={0.22} />
          </mesh>
          <mesh position={[-0.36, 0.19, 0.08]} rotation={[0, 0.18, 0]}>
            <boxGeometry args={[0.46, 0.04, 0.34]} />
            <meshStandardMaterial color="#ebe4d7" roughness={0.8} />
          </mesh>
          <mesh position={[0.42, 0.19, -0.06]} rotation={[0, -0.35, 0]}>
            <boxGeometry args={[0.18, 0.025, 0.06]} />
            <meshStandardMaterial color="#101216" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0.14, 0.23, 0.18]}>
            <cylinderGeometry args={[0.045, 0.04, 0.09, 14]} />
            <meshStandardMaterial color="#d8d2c7" roughness={0.4} />
          </mesh>
        </group>

        {/* REAL ALPHA PRODUCTS: ALPHA Arc Cinema Bar ($749) + Terra Sub ($499) */}
        <group position={[0, 0.92, -2.1]}>
          <SpeakerLite
            productId="alpha-arc-atmos"
            formFactor="soundbar"
            finish="carbon"
            scale={0.92}
            highlight={0.3}
          />
        </group>
        <group position={[2.95, 0.16, -1.95]} rotation={[0, -0.18, 0]}>
          <BlobShadow position={[0, 0.01, 0]} size={1.15} opacity={0.55} />
          <SpeakerLite
            productId="alpha-terra-sub"
            formFactor="monolith"
            finish="carbon"
            scale={0.78}
            highlight={0.25}
          />
        </group>

        <pointLight position={[0, 3.8, -0.5]} color="#9ab8e8" intensity={13} distance={16} />
        <pointLight position={[2.8, 2.3, 1.8]} color={PALETTE.sodium} intensity={12} distance={15} />
      </group>
    </group>
  );
};
