import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MaterialFinish, SpeakerFormFactor } from '../../types';
import { FINISH_CONFIGS } from '../../data/productData';
import {
  getBrushedNormalTexture,
  getConeRibNormalMap,
  getPerforatedGrilleMaps,
  getWovenFabricMaps,
} from '../../world/materials/acousticTextures';
import {
  getRoundedBoxGeometry,
  getWooferConeGeometry,
  getSurroundGeometry,
  getHornWaveguideGeometry,
} from '../3d/speakerGeometries';

interface SpeakerLiteProps {
  productId?: string;
  formFactor: SpeakerFormFactor;
  finish: MaterialFinish;
  scale?: number;
  isAccessory?: boolean;
  highlight?: number;
  /** Optional ref array for zero-rerender continuous position-based illumination [0.14..1.18] */
  illuminationRef?: React.MutableRefObject<number[]>;
  plinthIndex?: number;
}

const MiniDriver: React.FC<{
  position: [number, number, number];
  scale?: number;
  ringColor: string;
  coilColor: string;
  highlight: number;
  isHorn?: boolean;
}> = ({
  position,
  scale = 1,
  ringColor,
  coilColor,
  highlight,
  isHorn = false,
}) => {
  const coneNormal = useMemo(() => getConeRibNormalMap(), []);
  const surroundGeo = useMemo(
    () => getSurroundGeometry(0.42, 0.52, 0.05, 32),
    []
  );
  const coneGeo = useMemo(
    () => getWooferConeGeometry(0.13, 0.44, 0.14, 28),
    []
  );
  const hornGeo = useMemo(
    () => getHornWaveguideGeometry(0.11, 0.32, 0.12, 28),
    []
  );

  if (isHorn) {
    return (
      <group position={position} scale={scale}>
        <mesh geometry={hornGeo} rotation={[Math.PI / 2, 0, 0]}>
          <meshStandardMaterial
            color="#2b2e36"
            metalness={0.9}
            roughness={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[0.33, 0.022, 14, 36]} />
          <meshStandardMaterial
            color={ringColor}
            emissive={ringColor}
            emissiveIntensity={1.25 + highlight * 1.1}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0, -0.06]}>
          <sphereGeometry args={[0.1, 18, 18]} />
          <meshStandardMaterial color={coilColor} metalness={0.95} roughness={0.14} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={position} scale={scale}>
      <mesh geometry={surroundGeo} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#141518" roughness={0.78} metalness={0.08} />
      </mesh>
      <mesh geometry={coneGeo} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial
          color="#24272e"
          metalness={0.34}
          roughness={0.4}
          normalMap={coneNormal}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh>
        <torusGeometry args={[0.52, 0.026, 14, 40]} />
        <meshStandardMaterial
          color={ringColor}
          emissive={ringColor}
          emissiveIntensity={1.25 + highlight * 1.1}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.13, 0.12, 20]} />
        <meshStandardMaterial color="#e5e0d5" metalness={0.95} roughness={0.14} />
      </mesh>
    </group>
  );
};

interface CachedMatEntry {
  mat: THREE.MeshStandardMaterial;
  baseColor: THREE.Color;
  baseEmissiveIntensity: number;
  isEmissive: boolean;
}

export const SpeakerLite: React.FC<SpeakerLiteProps> = ({
  productId,
  formFactor,
  finish,
  scale = 0.52,
  isAccessory = false,
  highlight = 0,
  illuminationRef,
  plinthIndex,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const cachedMatsRef = useRef<CachedMatEntry[]>([]);
  const lastIllumRef = useRef<number>(-1);

  const finishCfg = useMemo(
    () => FINISH_CONFIGS.find((f) => f.id === finish) ?? FINISH_CONFIGS[0],
    [finish]
  );

  const brushed = useMemo(() => getBrushedNormalTexture(), []);
  const perfMaps = useMemo(() => getPerforatedGrilleMaps(), []);
  const fabricMaps = useMemo(() => getWovenFabricMaps(), []);

  // Cache material references once for smooth 60fps position-based carousel illumination
  useEffect(() => {
    if (!rootRef.current || !illuminationRef || plinthIndex === undefined) {
      cachedMatsRef.current = [];
      return;
    }
    const entries: CachedMatEntry[] = [];
    rootRef.current.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        const mat = obj.material;
        const isEmissive = mat.emissive && mat.emissive.getHex() !== 0x000000;
        entries.push({
          mat,
          baseColor: mat.color.clone(),
          baseEmissiveIntensity: mat.emissiveIntensity,
          isEmissive,
        });
      }
    });
    cachedMatsRef.current = entries;
    lastIllumRef.current = -1;
  }, [illuminationRef, plinthIndex, productId, finish]);

  useFrame(() => {
    if (!illuminationRef || plinthIndex === undefined || cachedMatsRef.current.length === 0) {
      return;
    }
    const illum = illuminationRef.current[plinthIndex] ?? 1;
    if (Math.abs(illum - lastIllumRef.current) < 0.004) return;
    lastIllumRef.current = illum;

    // Continuous smooth lighting response: darkens reflections, surface luminance & emissive smoothly
    const diffuseMult = 0.34 + illum * 0.72;
    const envMult = 0.25 + illum * 1.45;
    const emissiveMult = 0.16 + illum * 1.05;

    for (let i = 0; i < cachedMatsRef.current.length; i++) {
      const entry = cachedMatsRef.current[i];
      entry.mat.envMapIntensity = envMult;
      if (entry.isEmissive) {
        entry.mat.emissiveIntensity = entry.baseEmissiveIntensity * emissiveMult;
      } else {
        entry.mat.color.copy(entry.baseColor).multiplyScalar(diffuseMult);
      }
    }
  });

  // 8. ALPHA Magnetic Iso-Dock & Strap
  if (isAccessory || productId === 'alpha-iso-dock') {
    return (
      <group ref={rootRef} scale={scale}>
        <mesh position={[0, 0.24, 0]} rotation={[0.14, 0, 0]} castShadow>
          <cylinderGeometry args={[0.56, 0.68, 0.24, 36]} />
          <meshStandardMaterial
            color={finishCfg.chassisColor}
            metalness={finishCfg.metalness}
            roughness={finishCfg.roughness}
            normalMap={brushed}
          />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.69, 0.71, 0.05, 36]} />
          <meshStandardMaterial color="#14161a" roughness={0.86} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.37, 0.02]} rotation={[Math.PI / 2 + 0.14, 0, 0]}>
          <torusGeometry args={[0.38, 0.028, 14, 40]} />
          <meshStandardMaterial
            color={finishCfg.ringColor}
            emissive={finishCfg.ringColor}
            emissiveIntensity={1.45 + highlight * 1.1}
            toneMapped={false}
          />
        </mesh>
        {[-0.12, 0, 0.12].map((px, i) => (
          <mesh key={i} position={[px, 0.38, 0.02]}>
            <cylinderGeometry args={[0.022, 0.022, 0.05, 12]} />
            <meshStandardMaterial color="#f5b841" metalness={0.98} roughness={0.12} />
          </mesh>
        ))}
        <mesh position={[0, 0.68, -0.18]} rotation={[0.25, 0, 0]}>
          <torusGeometry args={[0.28, 0.042, 12, 36]} />
          <meshStandardMaterial
            color={finishCfg.coreColor}
            roughness={0.88}
            metalness={0.12}
            normalMap={fabricMaps.normalMap}
          />
        </mesh>
      </group>
    );
  }

  // 2. ALPHA Nomad Pro
  if (productId === 'alpha-nomad-pro') {
    const capsuleGeo = getRoundedBoxGeometry(1.75, 0.78, 0.78, 4, 0.34);
    return (
      <group ref={rootRef} scale={scale} position={[0, (0.85 * scale) / 2, 0]}>
        <mesh geometry={capsuleGeo} castShadow>
          <meshStandardMaterial
            color={finishCfg.chassisColor}
            metalness={finishCfg.metalness}
            roughness={finishCfg.roughness}
            normalMap={brushed}
          />
        </mesh>
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.395, 0.395, 1.08, 28, 1, true]} />
          <meshStandardMaterial
            color={finishCfg.coreColor}
            roughness={0.88}
            metalness={0.1}
            normalMap={fabricMaps.normalMap}
          />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.82, 0, 0]}>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.35, 0.065, 14, 32]} />
              <meshStandardMaterial color="#16181c" roughness={0.85} metalness={0.06} />
            </mesh>
            <mesh position={[side * 0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.24, 0.28, 0.04, 24]} />
              <meshStandardMaterial
                color={finishCfg.ringColor}
                emissive={finishCfg.ringColor}
                emissiveIntensity={0.75 + highlight * 0.7}
                metalness={0.8}
                roughness={0.25}
              />
            </mesh>
          </group>
        ))}
        <MiniDriver
          position={[-0.36, 0, 0.38]}
          scale={0.48}
          ringColor={finishCfg.ringColor}
          coilColor={finishCfg.coilColor}
          highlight={highlight}
        />
        <MiniDriver
          position={[0.36, 0, 0.38]}
          scale={0.48}
          ringColor={finishCfg.ringColor}
          coilColor={finishCfg.coilColor}
          highlight={highlight}
        />
        <mesh position={[0, 0.48, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.36, 0.036, 12, 36, Math.PI]} />
          <meshStandardMaterial color={finishCfg.ringColor} metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
    );
  }

  // 3. ALPHA Pulse Go
  if (productId === 'alpha-pulse-mini') {
    const pocketGeo = getRoundedBoxGeometry(1.12, 1.12, 0.56, 4, 0.26);
    const frontMeshGeo = getRoundedBoxGeometry(0.94, 0.94, 0.06, 3, 0.2);
    return (
      <group ref={rootRef} scale={scale} position={[0, (1.16 * scale) / 2, 0]}>
        <mesh geometry={pocketGeo} castShadow>
          <meshStandardMaterial
            color={finishCfg.chassisColor}
            metalness={finishCfg.metalness}
            roughness={finishCfg.roughness}
            normalMap={brushed}
          />
        </mesh>
        <mesh geometry={frontMeshGeo} position={[0, 0, 0.27]}>
          <meshStandardMaterial
            color={finishCfg.coreColor}
            roughness={0.85}
            metalness={0.12}
            normalMap={fabricMaps.normalMap}
          />
        </mesh>
        <MiniDriver
          position={[0, -0.02, 0.3]}
          scale={0.68}
          ringColor={finishCfg.ringColor}
          coilColor={finishCfg.coilColor}
          highlight={highlight}
        />
        <mesh position={[0.58, 0.44, 0]} rotation={[0, 0, -Math.PI / 4]}>
          <torusGeometry args={[0.18, 0.028, 12, 28]} />
          <meshStandardMaterial color="#181a1f" roughness={0.86} metalness={0.1} />
        </mesh>
      </group>
    );
  }

  // 4. ALPHA Titan 800
  if (productId === 'alpha-titan-800') {
    const towerGeo = getRoundedBoxGeometry(1.36, 2.32, 0.98, 4, 0.14);
    const grilleGeo = getRoundedBoxGeometry(1.22, 2.14, 0.05, 3, 0.1);
    return (
      <group ref={rootRef} scale={scale} position={[0, (2.38 * scale) / 2, 0]}>
        <mesh geometry={towerGeo} castShadow>
          <meshStandardMaterial
            color={finishCfg.chassisColor}
            metalness={finishCfg.metalness}
            roughness={finishCfg.roughness}
            normalMap={brushed}
          />
        </mesh>
        <mesh geometry={grilleGeo} position={[0, 0, 0.48]}>
          <meshStandardMaterial
            color={finishCfg.coreColor}
            metalness={0.78}
            roughness={0.34}
            normalMap={perfMaps.normalMap}
          />
        </mesh>
        <MiniDriver
          position={[0, -0.52, 0.51]}
          scale={0.86}
          ringColor={finishCfg.ringColor}
          coilColor={finishCfg.coilColor}
          highlight={highlight}
        />
        <MiniDriver
          position={[0, 0.44, 0.51]}
          scale={0.82}
          ringColor={finishCfg.ringColor}
          coilColor={finishCfg.coilColor}
          highlight={highlight}
        />
        <mesh position={[0, -0.04, 0.52]}>
          <boxGeometry args={[0.88, 0.03, 0.024]} />
          <meshStandardMaterial
            color={finishCfg.ringColor}
            emissive={finishCfg.ringColor}
            emissiveIntensity={2.1 + highlight}
            toneMapped={false}
          />
        </mesh>
      </group>
    );
  }

  // 6. ALPHA Terra Sub
  if (productId === 'alpha-terra-sub') {
    const cubeGeo = getRoundedBoxGeometry(1.52, 1.48, 1.48, 4, 0.14);
    return (
      <group ref={rootRef} scale={scale} position={[0, (1.64 * scale) / 2, 0]}>
        <mesh geometry={cubeGeo} castShadow>
          <meshStandardMaterial
            color={finishCfg.chassisColor}
            metalness={finishCfg.metalness}
            roughness={finishCfg.roughness}
            normalMap={brushed}
          />
        </mesh>
        <MiniDriver
          position={[0, 0.04, 0.74]}
          scale={1.08}
          ringColor={finishCfg.ringColor}
          coilColor={finishCfg.coilColor}
          highlight={highlight}
        />
        <mesh position={[0, -0.58, 0.73]}>
          <boxGeometry args={[0.96, 0.08, 0.06]} />
          <meshStandardMaterial color="#090b0f" roughness={0.9} metalness={0.1} />
        </mesh>
        {[-0.56, 0.56].map((x) =>
          [-0.56, 0.56].map((z) => (
            <mesh key={`${x}_${z}`} position={[x, -0.82, z]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.08, 0.16, 18]} />
              <meshStandardMaterial color={finishCfg.coilColor} metalness={0.95} roughness={0.18} />
            </mesh>
          ))
        )}
      </group>
    );
  }

  // 7. ALPHA Reference Duo
  if (productId === 'alpha-studio-duo') {
    const unitGeo = getRoundedBoxGeometry(0.86, 1.65, 0.74, 4, 0.1);
    return (
      <group ref={rootRef} scale={scale} position={[0, (1.68 * scale) / 2, 0]}>
        {[-0.6, 0.6].map((xPos, idx) => (
          <group
            key={idx}
            position={[xPos, 0, 0]}
            rotation={[0, idx === 0 ? 0.14 : -0.14, 0]}
          >
            <mesh geometry={unitGeo} castShadow>
              <meshStandardMaterial
                color={finishCfg.chassisColor}
                metalness={finishCfg.metalness}
                roughness={finishCfg.roughness}
                normalMap={brushed}
              />
            </mesh>
            <MiniDriver
              position={[0, -0.26, 0.37]}
              scale={0.62}
              ringColor={finishCfg.ringColor}
              coilColor={finishCfg.coilColor}
              highlight={highlight}
            />
            <MiniDriver
              position={[0, 0.36, 0.37]}
              scale={0.68}
              ringColor={finishCfg.ringColor}
              coilColor={finishCfg.coilColor}
              highlight={highlight}
              isHorn
            />
          </group>
        ))}
      </group>
    );
  }

  // 5. ALPHA Arc Cinema Bar OR 1. ALPHA Monolith 01
  const dims: [number, number, number] =
    formFactor === 'soundbar' ? [2.85, 0.5, 0.58] : [1.42, 1.92, 0.84];
  const radius = formFactor === 'soundbar' ? 0.12 : 0.11;
  const bodyGeo = getRoundedBoxGeometry(dims[0], dims[1], dims[2], 4, radius);
  const bezelGeo = getRoundedBoxGeometry(
    dims[0] - 0.12,
    dims[1] - 0.12,
    0.05,
    3,
    radius * 0.75
  );

  return (
    <group ref={rootRef} scale={scale} position={[0, (dims[1] * scale) / 2, 0]}>
      <mesh geometry={bodyGeo} castShadow>
        <meshStandardMaterial
          color={finishCfg.chassisColor}
          metalness={finishCfg.metalness}
          roughness={finishCfg.roughness}
          normalMap={brushed}
        />
      </mesh>
      <mesh geometry={bezelGeo} position={[0, 0, dims[2] / 2 + 0.015]}>
        <meshStandardMaterial
          color={finishCfg.coreColor}
          metalness={0.82}
          roughness={0.32}
          normalMap={perfMaps.normalMap}
        />
      </mesh>

      {formFactor === 'soundbar' ? (
        <>
          <MiniDriver
            position={[-0.88, 0, dims[2] / 2 + 0.04]}
            scale={0.38}
            ringColor={finishCfg.ringColor}
            coilColor={finishCfg.coilColor}
            highlight={highlight}
          />
          <MiniDriver
            position={[0, 0, dims[2] / 2 + 0.04]}
            scale={0.44}
            ringColor={finishCfg.ringColor}
            coilColor={finishCfg.coilColor}
            highlight={highlight}
            isHorn
          />
          <MiniDriver
            position={[0.88, 0, dims[2] / 2 + 0.04]}
            scale={0.38}
            ringColor={finishCfg.ringColor}
            coilColor={finishCfg.coilColor}
            highlight={highlight}
          />
          {[-0.95, 0.95].map((x, i) => (
            <mesh
              key={i}
              position={[x, dims[1] / 2 + 0.008, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <ringGeometry args={[0.14, 0.18, 24]} />
              <meshStandardMaterial
                color={finishCfg.ringColor}
                emissive={finishCfg.ringColor}
                emissiveIntensity={1.4}
                toneMapped={false}
              />
            </mesh>
          ))}
        </>
      ) : (
        <>
          <MiniDriver
            position={[0, -0.3, dims[2] / 2 + 0.04]}
            scale={0.84}
            ringColor={finishCfg.ringColor}
            coilColor={finishCfg.coilColor}
            highlight={highlight}
          />
          <MiniDriver
            position={[0, 0.44, dims[2] / 2 + 0.04]}
            scale={0.78}
            ringColor={finishCfg.ringColor}
            coilColor={finishCfg.coilColor}
            highlight={highlight}
            isHorn
          />
          <mesh position={[0, 0.08, dims[2] / 2 + 0.05]}>
            <boxGeometry args={[0.85, 0.024, 0.02]} />
            <meshStandardMaterial
              color={finishCfg.ringColor}
              emissive={finishCfg.ringColor}
              emissiveIntensity={1.9 + highlight}
              toneMapped={false}
            />
          </mesh>
        </>
      )}
    </group>
  );
};
