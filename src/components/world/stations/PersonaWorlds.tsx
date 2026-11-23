import React, { useMemo, useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { acousticEngine } from '../../../utils/audioEngine';
import { setWorldCursor } from '../../ui/Cursor';
import { SpeakerLite } from '../SpeakerLite';
import { BlobShadow } from '../BlobShadow';
import { getRoundedBoxGeometry } from '../../3d/speakerGeometries';
import {
  getBrushedNormalTexture,
  getStoneConcreteMaps,
  getWoodGrainMaps,
  getWovenFabricMaps,
} from '../../../world/materials/acousticTextures';

const BOOK_COLORS = ['#9b4c3a', '#354d63', '#c8a878', '#2a2e36', '#5e6b52', '#8f6c4e'];

interface CraftedSofaProps {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  seats?: number;
  baseColor?: string;
  cushionColor?: string;
  throwColor?: string;
  fabricMaps: { normalMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture };
  woodMaps: { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture; normalMap: THREE.CanvasTexture };
}

/**
 * Multi-part upholstered architectural sofa with recessed timber plinth, tapered legs,
 * individual rounded seat/back cushions, beveled arms, woven throw pillow, and grounded contact shadow.
 */
const CraftedSofa: React.FC<CraftedSofaProps> = ({
  position,
  rotationY = 0,
  width = 3.2,
  seats = 3,
  baseColor = '#2b231d',
  cushionColor = '#cfc6b8',
  throwColor = '#8f4c36',
  fabricMaps,
  woodMaps,
}) => {
  const innerW = width - 0.34;
  const seatW = innerW / seats - 0.03;

  const baseGeo = useMemo(() => getRoundedBoxGeometry(width, 0.14, 1.02, 2, 0.03), [width]);
  const armGeo = useMemo(() => getRoundedBoxGeometry(0.17, 0.44, 0.98, 2, 0.045), []);
  const seatGeo = useMemo(() => getRoundedBoxGeometry(seatW, 0.17, 0.82, 3, 0.055), [seatW]);
  const backGeo = useMemo(() => getRoundedBoxGeometry(seatW, 0.38, 0.22, 3, 0.06), [seatW]);
  const throwGeo = useMemo(() => getRoundedBoxGeometry(0.38, 0.32, 0.14, 3, 0.05), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <BlobShadow position={[0, 0.015, 0]} size={width * 1.15} opacity={0.44} />

      {/* Four Recessed Matte-Steel / Dark Timber Legs */}
      {[
        [-width * 0.44, -0.4],
        [width * 0.44, -0.4],
        [-width * 0.44, 0.4],
        [width * 0.44, 0.4],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.07, lz]}>
          <cylinderGeometry args={[0.028, 0.02, 0.14, 12]} />
          <meshStandardMaterial color="#181b21" metalness={0.78} roughness={0.32} />
        </mesh>
      ))}

      {/* Sculpted Timber Plinth Deck */}
      <mesh geometry={baseGeo} position={[0, 0.18, 0]} receiveShadow>
        <meshStandardMaterial
          color={baseColor}
          map={woodMaps.map}
          roughnessMap={woodMaps.roughnessMap}
          normalMap={woodMaps.normalMap}
          roughness={0.62}
        />
      </mesh>

      {/* Beveled Upholstered Armrests */}
      {[-width * 0.5 + 0.085, width * 0.5 - 0.085].map((ax, i) => (
        <mesh key={i} geometry={armGeo} position={[ax, 0.44, 0]}>
          <meshStandardMaterial
            color={cushionColor}
            normalMap={fabricMaps.normalMap}
            roughnessMap={fabricMaps.roughnessMap}
            roughness={0.92}
          />
        </mesh>
      ))}

      {/* Individual Cushioned Seats & Reclined Backrest Pillows */}
      {Array.from({ length: seats }, (_, idx) => {
        const cx = -innerW * 0.5 + (idx + 0.5) * (innerW / seats);
        return (
          <group key={idx} position={[cx, 0, 0]}>
            <mesh geometry={seatGeo} position={[0, 0.33, 0.06]} receiveShadow>
              <meshStandardMaterial
                color={cushionColor}
                normalMap={fabricMaps.normalMap}
                roughnessMap={fabricMaps.roughnessMap}
                roughness={0.94}
              />
            </mesh>
            <mesh geometry={backGeo} position={[0, 0.54, -0.34]} rotation={[-0.14, 0, 0]}>
              <meshStandardMaterial
                color={cushionColor}
                normalMap={fabricMaps.normalMap}
                roughnessMap={fabricMaps.roughnessMap}
                roughness={0.95}
              />
            </mesh>
          </group>
        );
      })}

      {/* Accent Throw Pillow Resting Against Right Arm */}
      <mesh
        geometry={throwGeo}
        position={[width * 0.32, 0.48, -0.08]}
        rotation={[-0.18, -0.45, 0.15]}
      >
        <meshStandardMaterial
          color={throwColor}
          normalMap={fabricMaps.normalMap}
          roughnessMap={fabricMaps.roughnessMap}
          roughness={0.96}
        />
      </mesh>
    </group>
  );
};

/**
 * Architectural lounge chair with slender welded steel frame & contoured cushions.
 */
const CraftedLoungeChair: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  fabricMaps: { normalMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture };
}> = ({ position, rotationY = 0, fabricMaps }) => {
  const seatGeo = useMemo(() => getRoundedBoxGeometry(0.76, 0.15, 0.72, 3, 0.05), []);
  const backGeo = useMemo(() => getRoundedBoxGeometry(0.74, 0.46, 0.16, 3, 0.055), []);
  const armGeo = useMemo(() => getRoundedBoxGeometry(0.08, 0.05, 0.62, 2, 0.02), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <BlobShadow position={[0, 0.015, 0]} size={1.25} opacity={0.45} />
      {[-0.36, 0.36].map((sx, i) => (
        <group key={i} position={[sx, 0, 0]}>
          <mesh position={[0, 0.24, 0.28]}>
            <cylinderGeometry args={[0.016, 0.016, 0.48, 10]} />
            <meshStandardMaterial color="#181b21" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.24, -0.28]}>
            <cylinderGeometry args={[0.016, 0.016, 0.48, 10]} />
            <meshStandardMaterial color="#181b21" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh geometry={armGeo} position={[0, 0.49, 0]}>
            <meshStandardMaterial color="#3c281c" roughness={0.55} />
          </mesh>
        </group>
      ))}
      <mesh geometry={seatGeo} position={[0, 0.31, 0.04]} rotation={[-0.08, 0, 0]}>
        <meshStandardMaterial
          color="#785842"
          normalMap={fabricMaps.normalMap}
          roughnessMap={fabricMaps.roughnessMap}
          roughness={0.88}
        />
      </mesh>
      <mesh geometry={backGeo} position={[0, 0.56, -0.27]} rotation={[-0.26, 0, 0]}>
        <meshStandardMaterial
          color="#6c4d39"
          normalMap={fabricMaps.normalMap}
          roughnessMap={fabricMaps.roughnessMap}
          roughness={0.9}
        />
      </mesh>
    </group>
  );
};

/**
 * PHASE 02: THE WORLD THROUGH YOU
 * Sculpted, textured human habitats built from chamfered architectural furniture,
 * organic layered coastal geology, woven upholstery, grounded contact shadows,
 * recessed stone fire-bowl, and real ALPHA audio hardware.
 */
export const PersonaWorlds: React.FC = () => {
  const [lanternBright, setLanternBright] = useState(true);
  const [turntableActive, setTurntableActive] = useState(true);
  const [fireStoked, setFireStoked] = useState(false);
  const [cinemaDim, setCinemaDim] = useState(true);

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
  const embersInstancedRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const woodMaps = useMemo(() => getWoodGrainMaps(), []);
  const stoneMaps = useMemo(() => getStoneConcreteMaps(), []);
  const fabricMaps = useMemo(() => getWovenFabricMaps(), []);
  const metalNormal = useMemo(() => getBrushedNormalTexture(), []);

  // Organic layered coastal boulder geometry (smoothed vertex normals, zero flat crystal faces)
  const canyonRockGeo = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(0.95, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const disp =
        1.0 +
        0.16 * Math.sin(vx * 3.1 + vz * 2.3) +
        0.11 * Math.cos(vy * 4.6 - vx * 2.7) +
        0.07 * Math.sin(vz * 5.2 + vy * 3.1);
      // Slight horizontal sedimentary stratification flattening on upper ridges
      const yFlat = vy > 0 ? vy * 0.82 : vy * 0.95;
      pos.setXYZ(i, vx * disp, yFlat * disp, vz * disp);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Chamfered architectural table/desk/credenza geometries (cached safely in shared pool)
  const campTableTopGeo = useMemo(() => getRoundedBoxGeometry(3.4, 0.09, 1.32, 2, 0.025), []);
  const packGeo = useMemo(() => getRoundedBoxGeometry(0.48, 0.62, 0.28, 3, 0.06), []);
  const deskTopGeo = useMemo(() => getRoundedBoxGeometry(5.1, 0.09, 1.65, 2, 0.025), []);
  const credenzaGeo = useMemo(() => getRoundedBoxGeometry(4.8, 0.62, 0.78, 2, 0.03), []);
  const coffeeTableTopGeo = useMemo(() => getRoundedBoxGeometry(2.05, 0.08, 0.94, 2, 0.03), []);
  const rugGeo = useMemo(() => getRoundedBoxGeometry(6.2, 0.03, 3.8, 2, 0.015), []);
  const creatorRugGeo = useMemo(() => getRoundedBoxGeometry(5.2, 0.025, 3.4, 2, 0.012), []);
  const djConsoleGeo = useMemo(() => getRoundedBoxGeometry(1.68, 0.92, 0.72, 2, 0.035), []);

  // Turned basalt stone fire-bowl profile (LatheGeometry with smooth recessed inner well)
  const fireBowlGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, 0.14),
      new THREE.Vector2(0.62, 0.14),
      new THREE.Vector2(0.76, 0.34),
      new THREE.Vector2(0.96, 0.36),
      new THREE.Vector2(1.02, 0.28),
      new THREE.Vector2(0.92, 0.04),
      new THREE.Vector2(0.78, 0.0),
      new THREE.Vector2(0.01, 0.0),
    ];
    const geo = new THREE.LatheGeometry(pts, 32);
    geo.computeVertexNormals();
    return geo;
  }, []);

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
          vec3 deep = vec3(0.05, 0.07, 0.12);
          vec3 silver = vec3(0.28, 0.40, 0.60);
          vec3 warm = vec3(0.52, 0.34, 0.18);
          float vignette = smoothstep(0.78, 0.10, r);
          vec3 col = mix(deep, mix(silver, warm, clamp(vUv.x * 0.6 + drift, 0.0, 1.0)), vignette * 0.76);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    if (canyonRocksRef.current) {
      const rocks = [
        [-5.6, 0.35, -2.8, 2.0, 0.85, 1.8, 0.2],
        [-2.3, 0.78, -5.4, 2.7, 1.45, 2.1, -0.3],
        [1.2, 0.88, -5.8, 3.1, 1.75, 2.3, 0.4],
        [5.2, 0.55, -4.1, 2.3, 1.15, 2.0, -0.25],
        [-6.4, 0.25, 0.9, 1.8, 0.72, 1.5, 0.5],
        [6.1, 0.28, 1.1, 1.9, 0.78, 1.6, -0.45],
        [-4.1, 1.25, -8.2, 4.1, 2.5, 2.9, 0.15],
        [3.6, 1.4, -8.6, 4.4, 2.9, 3.1, -0.2],
        [7.4, 1.0, -6.2, 2.9, 2.2, 2.4, 0.3],
      ];
      rocks.forEach(([x, y, z, sx, sy, sz, ry], idx) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(0.04, ry, -0.03);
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
        dummy.position.set(0, 3.42, -3.5 + i * 0.7);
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
        const angle = -0.3 + (i / towers) * Math.PI * 1.4;
        const rad = 16.0 + (i % 3) * 2.8;
        const h = 14.0 + ((i * 13) % 7) * 1.8;
        // Anchored well below -9m so roofs sit cleanly above parapet horizon with zero floating cutouts
        dummy.position.set(Math.cos(angle) * rad, h * 0.5 - 11.2, Math.sin(angle) * rad - 2.0);
        dummy.rotation.set(0, -angle, 0);
        dummy.scale.set(2.5 + (i % 2) * 1.1, h, 2.5);
        dummy.updateMatrix();
        skylineInstancedRef.current.setMatrixAt(i, dummy.matrix);
      }
      skylineInstancedRef.current.instanceMatrix.needsUpdate = true;
    }

    if (embersInstancedRef.current) {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + (i % 3) * 0.4;
        const r = 0.08 + (i % 4) * 0.12;
        dummy.position.set(Math.cos(a) * r, 0.18 + (i % 2) * 0.025, Math.sin(a) * r);
        dummy.rotation.set(i * 0.5, i * 0.9, i * 0.3);
        const s = 0.045 + (i % 3) * 0.018;
        dummy.scale.set(s * 1.3, s * 0.75, s);
        dummy.updateMatrix();
        embersInstancedRef.current.setMatrixAt(i, dummy.matrix);
        tmpColor.set(i % 3 === 0 ? '#ff6a1a' : i % 3 === 1 ? '#b83b0e' : '#2a1d19');
        embersInstancedRef.current.setColorAt(i, tmpColor);
      }
      embersInstancedRef.current.instanceMatrix.needsUpdate = true;
      if (embersInstancedRef.current.instanceColor) {
        embersInstancedRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [dummy, tmpColor]);

  useEffect(() => {
    return () => {
      canyonRockGeo.dispose();
      fireBowlGeo.dispose();
      screenWashMaterial.dispose();
    };
  }, [canyonRockGeo, fireBowlGeo, screenWashMaterial]);

  useFrame((state) => {
    const p = world.progress;
    const t = state.clock.getElapsedTime();

    const showExplorer = p >= 0.495 && p < 0.592;
    const showCreator = p >= 0.582 && p < 0.652;
    const showSocial = p >= 0.642 && p < 0.712;
    const showSanctuary = p >= 0.702 && p < 0.768;

    if (explorerGroupRef.current) explorerGroupRef.current.visible = showExplorer;
    if (creatorGroupRef.current) creatorGroupRef.current.visible = showCreator;
    if (socialGroupRef.current) socialGroupRef.current.visible = showSocial;
    if (sanctuaryGroupRef.current) sanctuaryGroupRef.current.visible = showSanctuary;

    if (showCreator && turntablePlatterRef.current && turntableActive && !world.reduced) {
      turntablePlatterRef.current.rotation.y = t * 1.1;
    }

    if (showSocial && fireGlowRef.current && !world.reduced) {
      const baseFire = fireStoked ? 22 : 13;
      fireGlowRef.current.intensity = baseFire + Math.sin(t * 3.1) * 1.9 + Math.cos(t * 5.2) * 0.9;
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
        {/* Wide Wet Coastal Slate Overlook Headland Shelf + Sedimentary Tiers */}
        <mesh position={[0, 0.12, 0]} receiveShadow>
          <cylinderGeometry args={[9.4, 10.6, 0.24, 36]} />
          <meshStandardMaterial
            color="#151b24"
            map={stoneMaps.map}
            roughnessMap={stoneMaps.roughnessMap}
            normalMap={stoneMaps.normalMap}
            roughness={0.36}
            metalness={0.26}
          />
        </mesh>
        <mesh position={[-1.4, 0.34, -1.8]}>
          <cylinderGeometry args={[2.6, 3.1, 0.22, 20]} />
          <meshStandardMaterial
            color="#1b232f"
            map={stoneMaps.map}
            roughnessMap={stoneMaps.roughnessMap}
            normalMap={stoneMaps.normalMap}
            roughness={0.44}
            metalness={0.2}
          />
        </mesh>

        {/* Sculpted Organic Canyon Boulders */}
        <instancedMesh ref={canyonRocksRef} args={[canyonRockGeo, undefined, 9]}>
          <meshStandardMaterial
            color="#202833"
            map={stoneMaps.map}
            roughnessMap={stoneMaps.roughnessMap}
            normalMap={stoneMaps.normalMap}
            roughness={0.78}
            metalness={0.12}
          />
        </instancedMesh>

        {/* Open-Sided Chamfered Timber Trail Shelter Canopy on Cast-Stone Post Piers */}
        <group position={[0, 0.24, -1.6]}>
          {[-2.4, 2.4].map((px, i) => (
            <group key={`exp-post-${i}`} position={[px, 0, -1.2]}>
              <BlobShadow position={[0, 0.015, 0]} size={0.55} opacity={0.45} />
              <mesh position={[0, 0.08, 0]}>
                <boxGeometry args={[0.34, 0.16, 0.34]} />
                <meshStandardMaterial color="#252c36" map={stoneMaps.map} roughness={0.72} />
              </mesh>
              <mesh position={[0, 1.5, 0]}>
                <boxGeometry args={[0.16, 2.84, 0.16]} />
                <meshStandardMaterial
                  color="#3a2c20"
                  map={woodMaps.map}
                  roughnessMap={woodMaps.roughnessMap}
                  normalMap={woodMaps.normalMap}
                  roughness={0.76}
                />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 2.95, 0.2]} rotation={[0.1, 0, 0]}>
            <boxGeometry args={[5.8, 0.1, 3.5]} />
            <meshStandardMaterial
              color="#2b2118"
              map={woodMaps.map}
              roughnessMap={woodMaps.roughnessMap}
              normalMap={woodMaps.normalMap}
              roughness={0.74}
            />
          </mesh>
        </group>

        {/* Stacked Split Firewood */}
        <group position={[-2.6, 0.42, -0.8]}>
          <BlobShadow position={[0, -0.1, 0]} size={0.95} opacity={0.42} />
          {[0, 0.12, 0.24].map((ly, li) => (
            <mesh key={`log-${li}`} position={[li * 0.08 - 0.08, ly, 0]} rotation={[0, 0.3, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.065, 0.56, 12]} />
              <meshStandardMaterial color="#4a3525" map={woodMaps.map} roughness={0.88} />
            </mesh>
          ))}
        </group>

        {/* Natural Ridge Path Slabs Leading Forward */}
        {[
          [5.2, 0.1, -1.2],
          [7.4, 0.18, -2.0],
        ].map(([sx, sy, sz], idx) => (
          <mesh key={`trail-step-${idx}`} position={[sx, sy, sz]} rotation={[0, -0.35 + idx * 0.12, 0]}>
            <cylinderGeometry args={[0.92, 1.05, 0.18, 12]} />
            <meshStandardMaterial color="#1b222c" map={stoneMaps.map} roughness={0.7} />
          </mesh>
        ))}

        {/* Weathered Timber Camp Trail Table & Grounded Bench */}
        <group position={[0, 0.28, 0]}>
          <BlobShadow position={[0, 0.02, 0]} size={3.9} opacity={0.5} />
          {[-1.35, 1.35].map((lx, idx) => (
            <mesh key={idx} position={[lx, 0.36, 0]}>
              <boxGeometry args={[0.12, 0.72, 1.08]} />
              <meshStandardMaterial color="#2f251d" map={woodMaps.map} roughness={0.82} />
            </mesh>
          ))}
          <mesh geometry={campTableTopGeo} position={[0, 0.76, 0]} receiveShadow>
            <meshStandardMaterial
              color="#544233"
              map={woodMaps.map}
              roughnessMap={woodMaps.roughnessMap}
              normalMap={woodMaps.normalMap}
              roughness={0.52}
            />
          </mesh>

          {/* Topographic Trail Map + River Pebble Weight */}
          <mesh position={[-0.78, 0.815, 0.15]} rotation={[-Math.PI / 2, 0, 0.18]}>
            <planeGeometry args={[1.05, 0.72]} />
            <meshStandardMaterial color="#dcd4c4" roughness={0.8} />
          </mesh>
          <mesh position={[-1.12, 0.85, -0.08]} scale={[1.1, 0.65, 0.9]}>
            <sphereGeometry args={[0.065, 14, 12]} />
            <meshStandardMaterial color="#404650" map={stoneMaps.map} roughness={0.72} />
          </mesh>

          {/* Interactive Hurricane Camp Lantern */}
          <group
            position={[-1.25, 0.81, -0.34]}
            onClick={(e) => {
              e.stopPropagation();
              setLanternBright((prev) => !prev);
              acousticEngine.playClick(540);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setWorldCursor('LANTERN');
            }}
            onPointerOut={() => setWorldCursor(null)}
          >
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.11, 0.13, 0.1, 16]} />
              <meshStandardMaterial color="#2b2621" metalness={0.82} roughness={0.32} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.24, 16]} />
              <meshStandardMaterial
                color={PALETTE.sodium}
                emissive={PALETTE.sodium}
                emissiveIntensity={lanternBright ? 2.1 : 0.75}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.37, 0]}>
              <cylinderGeometry args={[0.06, 0.11, 0.06, 16]} />
              <meshStandardMaterial color="#2b2621" metalness={0.82} roughness={0.32} />
            </mesh>
            <pointLight
              position={[0, 0.45, 0]}
              color={PALETTE.sodium}
              intensity={lanternBright ? 16 : 6}
              distance={11}
            />
          </group>

          {/* Brushed Steel Thermos & Enamel Camp Mug */}
          <mesh position={[-0.22, 0.98, -0.22]}>
            <cylinderGeometry args={[0.068, 0.072, 0.33, 18]} />
            <meshStandardMaterial color="#7b838d" normalMap={metalNormal} metalness={0.88} roughness={0.26} />
          </mesh>
          <mesh position={[-0.04, 0.875, 0.18]}>
            <cylinderGeometry args={[0.058, 0.052, 0.12, 18]} />
            <meshStandardMaterial color="#e0d8cc" roughness={0.42} />
          </mesh>

          {/* Coiled Rope & Chamfered Canvas Expedition Pack */}
          <mesh position={[1.15, 0.835, -0.28]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.2, 0.036, 12, 24]} />
            <meshStandardMaterial color="#8d5634" roughness={0.92} />
          </mesh>
          <group position={[1.38, 0.28, 0.45]} rotation={[0.12, -0.4, 0]}>
            <BlobShadow position={[0, -0.26, 0]} size={0.85} opacity={0.48} />
            <mesh geometry={packGeo}>
              <meshStandardMaterial
                color="#3d463a"
                normalMap={fabricMaps.normalMap}
                roughnessMap={fabricMaps.roughnessMap}
                roughness={0.88}
              />
            </mesh>
          </group>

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

        <pointLight position={[-3.5, 5.2, -3.5]} color={PALETTE.cobalt} intensity={15} distance={20} />
      </group>

      {/* =================================================================== */}
      {/* WORLD 02 — THE CREATOR: Enclosed Listening & Drafting Loft           */}
      {/* Center: [34, 0, -42]                                                */}
      {/* =================================================================== */}
      <group ref={creatorGroupRef} position={[34, 0, -42]} rotation={[0, -1.1, 0]}>
        {/* Extended Exterior Midnight Balcony Terrace overlooking Loft Window (eliminates left-margin black void on 1440x900) */}
        <group position={[-7.8, 0, -0.2]}>
          <mesh position={[0, 0.02, 0]} receiveShadow>
            <boxGeometry args={[6.8, 0.12, 9.2]} />
            <meshStandardMaterial color="#12161e" map={stoneMaps.map} roughness={0.62} />
          </mesh>
          <mesh position={[-3.3, 0.52, 0]}>
            <boxGeometry args={[0.24, 0.92, 9.2]} />
            <meshStandardMaterial color="#171c26" map={stoneMaps.map} roughness={0.68} />
          </mesh>
          {[-3.0, 0, 3.0].map((cz, ci) => (
            <mesh key={`ext-col-${ci}`} position={[-3.25, 2.25, cz]}>
              <boxGeometry args={[0.36, 4.3, 0.36]} />
              <meshStandardMaterial color="#181e29" roughness={0.58} />
            </mesh>
          ))}
          <pointLight position={[-1.0, 2.6, 0]} color="#4a6ba3" intensity={10} distance={12} />
        </group>

        {/* Wide-Plank Walnut Studio Floor + Chamfered Woven Charcoal Rug */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[9.0, 0.16, 7.2]} />
          <meshStandardMaterial
            color="#241b15"
            map={woodMaps.map}
            roughnessMap={woodMaps.roughnessMap}
            normalMap={woodMaps.normalMap}
            roughness={0.52}
            metalness={0.12}
          />
        </mesh>
        <group position={[0, 0.17, 0.3]}>
          <BlobShadow position={[0, 0.004, 0]} size={5.8} opacity={0.35} />
          <mesh geometry={creatorRugGeo}>
            <meshStandardMaterial
              color="#28242b"
              normalMap={fabricMaps.normalMap}
              roughnessMap={fabricMaps.roughnessMap}
              roughness={0.94}
            />
          </mesh>
        </group>

        {/* Slatted Walnut Acoustic Rear Wall */}
        <group position={[0, 2.2, -2.9]}>
          <mesh position={[0, 0, -0.08]}>
            <boxGeometry args={[8.8, 4.3, 0.14]} />
            <meshStandardMaterial color="#110e0c" roughness={0.8} />
          </mesh>
          {Array.from({ length: 19 }, (_, idx) => (
            <mesh key={idx} position={[-3.6 + idx * 0.4, 0, 0.02]}>
              <boxGeometry args={[0.14, 4.1, 0.12]} />
              <meshStandardMaterial
                color="#593c28"
                map={woodMaps.map}
                roughnessMap={woodMaps.roughnessMap}
                roughness={0.56}
              />
            </mesh>
          ))}
        </group>

        {/* Left Industrial Mullioned Window Wall Admitting Cool Twilight */}
        <group position={[-4.35, 2.25, -0.1]}>
          <mesh>
            <boxGeometry args={[0.14, 4.3, 5.8]} />
            <meshStandardMaterial color="#161b24" normalMap={metalNormal} metalness={0.72} roughness={0.34} />
          </mesh>
          <mesh position={[0.04, 0.1, 0]}>
            <boxGeometry args={[0.04, 3.3, 4.4]} />
            <meshStandardMaterial color="#3c5a8a" emissive="#2a4470" emissiveIntensity={0.45} roughness={0.2} />
          </mesh>
          <pointLight position={[1.2, 0.4, 0]} color="#6f97d4" intensity={14} distance={10} />
        </group>

        {/* Right Walnut Library Bookcase Wall with 36 Books & LP Sleeves */}
        <group position={[4.35, 2.25, -0.1]}>
          <mesh>
            <boxGeometry args={[0.2, 4.3, 5.8]} />
            <meshStandardMaterial color="#19130f" roughness={0.78} />
          </mesh>
          {[0.8, 1.52, 2.24].map((sy, si) => (
            <mesh key={`shelf-${si}`} position={[-0.22, sy - 2.25, 0]}>
              <boxGeometry args={[0.42, 0.05, 4.2]} />
              <meshStandardMaterial color="#593c28" map={woodMaps.map} roughness={0.52} />
            </mesh>
          ))}
        </group>
        <instancedMesh ref={booksInstancedRef} args={[undefined, undefined, 36]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.7} />
        </instancedMesh>

        {/* Coffered Timber Ceiling Beams */}
        <group position={[0, 4.3, -0.2]}>
          {[-1.8, 0, 1.8].map((bz, bi) => (
            <mesh key={`beam-${bi}`} position={[0, 0, bz]}>
              <boxGeometry args={[8.8, 0.18, 0.22]} />
              <meshStandardMaterial color="#1f1813" map={woodMaps.map} roughness={0.65} />
            </mesh>
          ))}
        </group>

        {/* Pushed-Back Upholstered Leather Drafting Stool on Grounded Sled Base */}
        <group position={[-0.35, 0.18, 1.25]} rotation={[0, 0.38, 0]}>
          <BlobShadow position={[0, 0.015, 0]} size={0.85} opacity={0.48} />
          {[0, 1, 2, 3].map((li) => {
            const ang = (li / 4) * Math.PI * 2 + 0.4;
            return (
              <mesh
                key={li}
                position={[Math.cos(ang) * 0.14, 0.25, Math.sin(ang) * 0.14]}
                rotation={[Math.sin(ang) * 0.2, 0, -Math.cos(ang) * 0.2]}
              >
                <cylinderGeometry args={[0.014, 0.012, 0.52, 8]} />
                <meshStandardMaterial color="#1c2026" metalness={0.84} roughness={0.3} />
              </mesh>
            );
          })}
          <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.17, 0.012, 8, 24]} />
            <meshStandardMaterial color="#2a2e36" metalness={0.8} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.53, 0]}>
            <cylinderGeometry args={[0.24, 0.22, 0.09, 24]} />
            <meshStandardMaterial
              color="#4f3524"
              normalMap={fabricMaps.normalMap}
              roughnessMap={fabricMaps.roughnessMap}
              roughness={0.68}
            />
          </mesh>
        </group>

        {/* Creator's Chamfered Walnut Studio Desk + Grounded Trestle Legs */}
        <group position={[0, 0.18, 0]}>
          {[-2.15, 2.15].map((dx, i) => (
            <group key={i} position={[dx, 0, 0]}>
              <BlobShadow position={[0, 0.015, 0]} size={1.55} opacity={0.45} />
              {[-0.55, 0.55].map((dz, j) => (
                <mesh key={j} position={[0, 0.45, dz]}>
                  <cylinderGeometry args={[0.028, 0.024, 0.9, 12]} />
                  <meshStandardMaterial color="#181b21" metalness={0.84} roughness={0.3} />
                </mesh>
              ))}
              <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.016, 0.016, 1.12, 10]} />
                <meshStandardMaterial color="#181b21" metalness={0.84} roughness={0.3} />
              </mesh>
            </group>
          ))}
          <mesh geometry={deskTopGeo} position={[0, 0.94, 0]} receiveShadow>
            <meshStandardMaterial
              color="#63422c"
              map={woodMaps.map}
              roughnessMap={woodMaps.roughnessMap}
              normalMap={woodMaps.normalMap}
              roughness={0.46}
              metalness={0.08}
            />
          </mesh>

          {/* Interactive Walnut-Plinth Turntable with Cue Toggle */}
          <group
            position={[0, 1.03, 0.06]}
            onClick={(e) => {
              e.stopPropagation();
              setTurntableActive((prev) => !prev);
              acousticEngine.playClick(turntableActive ? 420 : 660);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setWorldCursor(turntableActive ? 'PAUSE LP' : 'SPIN LP');
            }}
            onPointerOut={() => setWorldCursor(null)}
          >
            <BlobShadow position={[0, -0.04, 0]} size={1.2} opacity={0.38} />
            <mesh>
              <boxGeometry args={[1.05, 0.09, 0.82]} />
              <meshStandardMaterial color="#4a3120" map={woodMaps.map} roughness={0.42} />
            </mesh>
            <group ref={turntablePlatterRef} position={[-0.08, 0.06, 0]}>
              <mesh>
                <cylinderGeometry args={[0.34, 0.34, 0.02, 32]} />
                <meshStandardMaterial color="#0d0e12" roughness={0.18} metalness={0.55} />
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
          <mesh position={[0.92, 0.995, 0.34]} rotation={[-Math.PI / 2, 0, -0.14]}>
            <planeGeometry args={[0.68, 0.48]} />
            <meshStandardMaterial color="#efe8dc" roughness={0.82} />
          </mesh>
          <mesh position={[0.68, 1.045, -0.25]}>
            <cylinderGeometry args={[0.05, 0.042, 0.09, 18]} />
            <meshStandardMaterial color="#ded7cb" roughness={0.32} />
          </mesh>
          <mesh position={[-0.85, 1.015, 0.42]} rotation={[Math.PI / 2, 0, 0.4]}>
            <torusGeometry args={[0.11, 0.022, 10, 20, Math.PI * 1.3]} />
            <meshStandardMaterial color="#1f2329" metalness={0.75} roughness={0.35} />
          </mesh>

          {/* Brushed Brass Architect Task Lamp */}
          <group position={[-0.88, 0.99, -0.45]}>
            <mesh position={[0, 0.015, 0]}>
              <cylinderGeometry args={[0.11, 0.12, 0.03, 18]} />
              <meshStandardMaterial color="#202329" metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.25, 0]} rotation={[0.18, 0.35, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.55, 10]} />
              <meshStandardMaterial color="#1f2228" metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[0.12, 0.52, 0.15]} rotation={[0.45, 0, -0.2]}>
              <coneGeometry args={[0.14, 0.18, 18]} />
              <meshStandardMaterial color="#c9964a" normalMap={metalNormal} metalness={0.88} roughness={0.22} />
            </mesh>
            <pointLight position={[0.18, 0.44, 0.22]} color="#ffbe6e" intensity={18} distance={10} />
          </group>

          {/* Wooden Vinyl Jacket Crate with Angled LP Sleeves */}
          <group position={[-1.95, 0.34, 0.45]} rotation={[0, 0.2, 0]}>
            <BlobShadow position={[0, -0.32, 0]} size={0.85} opacity={0.44} />
            <mesh>
              <boxGeometry args={[0.62, 0.46, 0.52]} />
              <meshStandardMaterial color="#462f20" map={woodMaps.map} roughness={0.74} />
            </mesh>
            {[-0.14, 0, 0.14].map((lz, li) => (
              <mesh key={li} position={[0, 0.12, lz]} rotation={[0.12, 0, 0]}>
                <boxGeometry args={[0.5, 0.42, 0.03]} />
                <meshStandardMaterial color={BOOK_COLORS[li + 1]} roughness={0.65} />
              </mesh>
            ))}
          </group>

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
      {/* WORLD 03 — THE SOCIAL ONE: Twilight Rooftop Pergola & Fire-Bowl     */}
      {/* Center: [30, 0, -58]                                                */}
      {/* =================================================================== */}
      <group ref={socialGroupRef} position={[30, 0, -58]} rotation={[0, -2.0, 0]}>
        {/* Lower Urban Rooftop Deck Apron framing terrace smoothly into city twilight */}
        <mesh position={[0, -0.26, -1.2]}>
          <boxGeometry args={[20.0, 0.24, 17.5]} />
          <meshStandardMaterial color="#0e121a" map={stoneMaps.map} roughness={0.78} />
        </mesh>
        <pointLight position={[0, 3.2, -10.5]} color="#3a5282" intensity={16} distance={24} />

        {/* Stone Tile Rooftop Terrace Slab + Dark Architectural Parapet Skirt */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[10.8, 0.16, 9.2]} />
          <meshStandardMaterial
            color="#191e28"
            map={stoneMaps.map}
            roughnessMap={stoneMaps.roughnessMap}
            normalMap={stoneMaps.normalMap}
            roughness={0.58}
            metalness={0.18}
          />
        </mesh>
        {/* Outer Basalt Parapet Rim anchoring terrace to nocturnal skyline */}
        <mesh position={[0, 0.1, -4.52]}>
          <boxGeometry args={[11.1, 0.42, 0.26]} />
          <meshStandardMaterial color="#12161e" map={stoneMaps.map} roughness={0.68} />
        </mesh>

        {/* Anchored Twilight City Skyline Silhouette */}
        <instancedMesh ref={skylineInstancedRef} args={[undefined, undefined, 16]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#0b0e15" roughness={0.85} metalness={0.25} />
        </instancedMesh>

        {/* Overhead Cedar Pergola Frame + 11 Slats + Corded Warm Pendant Globes */}
        {[
          [-4.7, -3.9],
          [4.7, -3.9],
          [-4.7, 3.9],
          [4.7, 3.9],
        ].map(([px, pz], idx) => (
          <mesh key={`perg-post-${idx}`} position={[px, 1.75, pz]}>
            <boxGeometry args={[0.2, 3.3, 0.2]} />
            <meshStandardMaterial color="#34281d" map={woodMaps.map} roughness={0.76} />
          </mesh>
        ))}
        {/* Longitudinal Pergola Tie Beams */}
        {[-4.7, 4.7].map((bx, i) => (
          <mesh key={`tie-${i}`} position={[bx, 3.36, 0]}>
            <boxGeometry args={[0.22, 0.16, 8.2]} />
            <meshStandardMaterial color="#34281d" map={woodMaps.map} roughness={0.76} />
          </mesh>
        ))}
        <instancedMesh ref={pergolaSlatsRef} args={[undefined, undefined, 11]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#3d2f22" map={woodMaps.map} roughness={0.72} />
        </instancedMesh>
        {[-2.8, 0, 2.8].map((gx, gi) => (
          <group key={`globe-${gi}`} position={[gx, 3.4, -0.4]}>
            {/* Slender Suspension Cord connecting globe cleanly to pergola beam */}
            <mesh position={[0, -0.14, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 0.28, 8]} />
              <meshStandardMaterial color="#15181e" roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.32, 0]}>
              <sphereGeometry args={[0.095, 14, 12]} />
              <meshStandardMaterial
                color="#ffca85"
                emissive={PALETTE.sodium}
                emissiveIntensity={1.55}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {/* Glass & Steel Terrace Balustrade along Back Rim */}
        <group position={[0, 0.72, -4.4]}>
          <mesh>
            <boxGeometry args={[10.4, 0.95, 0.05]} />
            <meshStandardMaterial color="#1b263b" transparent opacity={0.34} metalness={0.85} roughness={0.12} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[10.5, 0.05, 0.08]} />
            <meshStandardMaterial color="#272d38" normalMap={metalNormal} metalness={0.85} roughness={0.28} />
          </mesh>
        </group>

        {/* Interactive Recessed Basalt Fire-Bowl (click to stoke ember blaze) */}
        <group
          position={[-0.9, 0.16, 0.45]}
          onClick={(e) => {
            e.stopPropagation();
            setFireStoked((prev) => !prev);
            acousticEngine.playClick(fireStoked ? 240 : 380);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setWorldCursor(fireStoked ? 'DAMPEN FIRE' : 'STOKE FIRE');
          }}
          onPointerOut={() => setWorldCursor(null)}
        >
          <BlobShadow position={[0, 0.015, 0]} size={2.5} opacity={0.55} />
          <mesh geometry={fireBowlGeo}>
            <meshStandardMaterial
              color="#252830"
              map={stoneMaps.map}
              roughnessMap={stoneMaps.roughnessMap}
              normalMap={stoneMaps.normalMap}
              roughness={0.78}
              metalness={0.14}
            />
          </mesh>
          {/* Dark Inner Ash & Charcoal Bed */}
          <mesh position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.64, 0.56, 0.05, 24]} />
            <meshStandardMaterial color="#121012" roughness={0.95} />
          </mesh>
          {/* Irregular Glowing Ember Coals Nestled in Basin */}
          <instancedMesh ref={embersInstancedRef} args={[undefined, undefined, 14]}>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#ff5a14"
              emissiveIntensity={fireStoked ? 2.4 : 1.3}
              roughness={0.6}
            />
          </instancedMesh>
          <pointLight ref={fireGlowRef} position={[0, 0.6, 0]} color="#ff8236" intensity={fireStoked ? 22 : 13} distance={14} />
        </group>

        {/* Primary Crafted Outdoor Lounge Sofa facing Fire-Bowl */}
        <CraftedSofa
          position={[-2.55, 0.16, -1.6]}
          rotationY={0.35}
          width={2.95}
          seats={3}
          baseColor="#322820"
          cushionColor="#cfc6b8"
          throwColor="#8f4c36"
          fabricMaps={fabricMaps}
          woodMaps={woodMaps}
        />

        {/* Secondary Crafted Conversation Sofa & Chamfered Cocktail Side Table (visible in 360° orbit) */}
        <group position={[1.45, 0.16, 2.2]}>
          <CraftedSofa
            position={[0, 0, 0]}
            rotationY={-2.65}
            width={2.45}
            seats={2}
            baseColor="#2b2622"
            cushionColor="#c2b9ac"
            throwColor="#4e5d52"
            fabricMaps={fabricMaps}
            woodMaps={woodMaps}
          />
          <group position={[-1.65, 0, -0.35]}>
            <BlobShadow position={[0, 0.015, 0]} size={1.1} opacity={0.44} />
            <mesh position={[0, 0.21, 0]}>
              <cylinderGeometry args={[0.38, 0.34, 0.38, 22]} />
              <meshStandardMaterial color="#252830" map={stoneMaps.map} roughness={0.62} />
            </mesh>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.04, 0.036, 0.1, 14]} />
              <meshStandardMaterial color="#a6c4e0" transparent opacity={0.6} roughness={0.1} />
            </mesh>
          </group>
        </group>

        {/* Beveled Compact DJ Controller Booth + Beverage Tumblers */}
        <group position={[1.15, 0.16, -1.5]}>
          <BlobShadow position={[0, 0.015, 0]} size={2.1} opacity={0.48} />
          <mesh geometry={djConsoleGeo} position={[0, 0.46, 0]}>
            <meshStandardMaterial
              color="#1c212b"
              normalMap={metalNormal}
              roughness={0.45}
              metalness={0.38}
            />
          </mesh>
          <mesh position={[-0.36, 0.935, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.02, 24]} />
            <meshStandardMaterial color="#101216" metalness={0.8} roughness={0.22} />
          </mesh>
          <mesh position={[0.36, 0.935, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.02, 24]} />
            <meshStandardMaterial color="#101216" metalness={0.8} roughness={0.22} />
          </mesh>
          {[0.62, 0.76].map((gx, gi) => (
            <mesh key={gi} position={[gx, 0.985, 0.22]}>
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
        {/* Extended Adjacent Sanctuary Gallery Wing so wide desktop views stay framed in architecture */}
        <group position={[-7.2, 0, 0.2]}>
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <boxGeometry args={[5.8, 0.12, 9.6]} />
            <meshStandardMaterial color="#141318" map={woodMaps.map} roughness={0.68} />
          </mesh>
          <mesh position={[-2.6, 2.35, -1.8]}>
            <boxGeometry args={[0.3, 4.4, 7.2]} />
            <meshStandardMaterial color="#141118" map={woodMaps.map} roughness={0.78} />
          </mesh>
          <pointLight position={[-0.6, 2.8, 0]} color="#536894" intensity={9} distance={11} />
        </group>

        {/* Timber Floor Base + Chamfered Boucle Area Rug */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[9.8, 0.16, 8.2]} />
          <meshStandardMaterial
            color="#201a16"
            map={woodMaps.map}
            roughnessMap={woodMaps.roughnessMap}
            normalMap={woodMaps.normalMap}
            roughness={0.55}
            metalness={0.12}
          />
        </mesh>
        <group position={[0, 0.17, 0.85]}>
          <BlobShadow position={[0, 0.004, 0]} size={6.8} opacity={0.36} />
          <mesh geometry={rugGeo}>
            <meshStandardMaterial
              color="#28242b"
              normalMap={fabricMaps.normalMap}
              roughnessMap={fabricMaps.roughnessMap}
              roughness={0.95}
            />
          </mesh>
        </group>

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
            <meshStandardMaterial color="#151116" map={woodMaps.map} roughness={0.78} />
          </mesh>
          <mesh position={[-0.14, 0.25, -0.8]}>
            <boxGeometry args={[0.08, 0.65, 0.12]} />
            <meshStandardMaterial color={PALETTE.sodium} emissive={PALETTE.sodium} emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
        </group>

        {/* Left Rear Entry Column (keeps 0.72 camera sightline open) */}
        <mesh position={[-4.55, 2.35, -1.8]}>
          <boxGeometry args={[0.35, 4.4, 2.2]} />
          <meshStandardMaterial color="#151116" map={woodMaps.map} roughness={0.82} />
        </mesh>

        {/* Coffered Acoustic Timber Ceiling Beams */}
        <group position={[0, 4.55, -0.4]}>
          {[-2.0, 0, 2.0].map((bz, bi) => (
            <mesh key={`sanc-beam-${bi}`} position={[0, 0, bz]}>
              <boxGeometry args={[9.4, 0.18, 0.24]} />
              <meshStandardMaterial color="#211b16" map={woodMaps.map} roughness={0.68} />
            </mesh>
          ))}
        </group>

        {/* Interactive Sculptural Brass Reading Floor Lamp (toggles Cinema Dim vs Lounge Reading Glow) */}
        <group
          position={[3.35, 0.16, 1.85]}
          onClick={(e) => {
            e.stopPropagation();
            setCinemaDim((prev) => !prev);
            acousticEngine.playClick(cinemaDim ? 620 : 390);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setWorldCursor(cinemaDim ? 'LOUNGE LIGHT' : 'CINEMA DIM');
          }}
          onPointerOut={() => setWorldCursor(null)}
        >
          <BlobShadow position={[0, 0.015, 0]} size={0.85} opacity={0.48} />
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.24, 0.26, 0.06, 20]} />
            <meshStandardMaterial color="#2a221c" metalness={0.82} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.02, 0.025, 2.05, 10]} />
            <meshStandardMaterial color="#c9964a" normalMap={metalNormal} metalness={0.88} roughness={0.24} />
          </mesh>
          <mesh position={[-0.22, 1.98, 0]} rotation={[0, 0, 0.25]}>
            <coneGeometry args={[0.2, 0.22, 18]} />
            <meshStandardMaterial
              color="#e6d9c5"
              emissive={PALETTE.sodium}
              emissiveIntensity={cinemaDim ? 0.75 : 1.8}
              roughness={0.45}
            />
          </mesh>
        </group>

        {/* Chamfered Walnut Media Credenza on Tapered Brushed-Steel Feet */}
        <group position={[0, 0.16, -2.15]}>
          <BlobShadow position={[0, 0.015, 0]} size={5.1} opacity={0.5} />
          {[-2.1, 2.1].map((lx, i) => (
            <mesh key={i} position={[lx, 0.07, 0]}>
              <cylinderGeometry args={[0.025, 0.018, 0.14, 10]} />
              <meshStandardMaterial color="#22252c" metalness={0.85} roughness={0.28} />
            </mesh>
          ))}
          <mesh geometry={credenzaGeo} position={[0, 0.45, 0]} receiveShadow>
            <meshStandardMaterial
              color="#523827"
              map={woodMaps.map}
              roughnessMap={woodMaps.roughnessMap}
              normalMap={woodMaps.normalMap}
              roughness={0.54}
            />
          </mesh>
        </group>

        {/* Full Crafted 3-Seat Living Sofa (compact vertical profile so Arc Bar & screen lead cleanly) */}
        <CraftedSofa
          position={[0, 0.16, 1.85]}
          rotationY={Math.PI}
          width={3.85}
          seats={3}
          baseColor="#2b211b"
          cushionColor="#d4cbbe"
          throwColor="#6e5440"
          fabricMaps={fabricMaps}
          woodMaps={woodMaps}
        />

        {/* Angled Architectural Lounge Chair */}
        <CraftedLoungeChair position={[-3.05, 0.16, 0.45]} rotationY={0.72} fabricMaps={fabricMaps} />

        {/* Chamfered Travertine & Steel Coffee Table with Open Art Book, Ceramic Mug & Remote */}
        <group position={[0, 0.16, -0.05]}>
          <BlobShadow position={[0, 0.015, 0]} size={2.45} opacity={0.45} />
          {[-0.85, 0.85].map((tx, i) => (
            <mesh key={i} position={[tx, 0.16, 0]}>
              <boxGeometry args={[0.05, 0.32, 0.72]} />
              <meshStandardMaterial color="#1c2026" metalness={0.82} roughness={0.32} />
            </mesh>
          ))}
          <mesh geometry={coffeeTableTopGeo} position={[0, 0.34, 0]}>
            <meshStandardMaterial
              color="#2f2a27"
              map={stoneMaps.map}
              roughnessMap={stoneMaps.roughnessMap}
              normalMap={stoneMaps.normalMap}
              roughness={0.44}
            />
          </mesh>
          {/* Open Hardbound Book (angled facing spreads) */}
          <group position={[-0.36, 0.39, 0.08]} rotation={[0, 0.18, 0]}>
            <mesh position={[-0.12, 0.01, 0]} rotation={[0, 0, -0.06]}>
              <boxGeometry args={[0.23, 0.025, 0.34]} />
              <meshStandardMaterial color="#efe8dc" roughness={0.82} />
            </mesh>
            <mesh position={[0.12, 0.01, 0]} rotation={[0, 0, 0.06]}>
              <boxGeometry args={[0.23, 0.025, 0.34]} />
              <meshStandardMaterial color="#efe8dc" roughness={0.82} />
            </mesh>
          </group>
          <mesh position={[0.42, 0.395, -0.06]} rotation={[0, -0.35, 0]}>
            <boxGeometry args={[0.18, 0.022, 0.055]} />
            <meshStandardMaterial color="#101216" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0.14, 0.425, 0.18]}>
            <cylinderGeometry args={[0.045, 0.04, 0.09, 14]} />
            <meshStandardMaterial color="#d8d2c7" roughness={0.38} />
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

        <pointLight position={[0, 3.8, -0.5]} color="#9ab8e8" intensity={cinemaDim ? 14 : 8} distance={16} />
        <pointLight position={[2.8, 2.3, 1.8]} color={PALETTE.sodium} intensity={cinemaDim ? 11 : 22} distance={16} />
      </group>
    </group>
  );
};
