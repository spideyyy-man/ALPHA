import React, { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ALPHA_PRODUCTS,
  FINISH_CONFIGS,
  getProductBounds,
} from '../../../data/productData';
import { MaterialFinish, ProductCategory } from '../../../types';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import {
  EXHIBITION_CENTER,
  EXHIBITION_PLINTH_RADIUS,
  EXHIBITION_START,
  EXHIBITION_END,
  exhibitProgressAt,
} from '../../../world/journey';
import { acousticEngine } from '../../../utils/audioEngine';
import {
  getBrushedNormalTexture,
  getStoneConcreteMaps,
} from '../../../world/materials/acousticTextures';
import { SpeakerLite } from '../SpeakerLite';
import { BlobShadow } from '../BlobShadow';
import { LightShaft } from '../LightShaft';
import { WorldText } from '../WorldText';
import { TransducerModel } from '../../3d/TransducerModel';
import { setWorldCursor } from '../../ui/Cursor';

interface ExhibitionProps {
  activeCategory: ProductCategory;
  currentExhibit: number;
  focusedIndex: number;
  focusFinish: MaterialFinish;
  focusCutaway: boolean;
  onFocusProduct: (index: number) => void;
  onSelectExhibit: (index: number) => void;
  dragRotationRef: React.MutableRefObject<{ x: number; y: number }>;
}

const COLONNADE_COUNT = 16;
const COLONNADE_RADIUS = 15.2; // Safely outside desktop (11.65m) and mobile (13.1m) camera orbits
const SPOKE_COUNT = 8;

const _basePedestalActive = new THREE.Color('#222836');
const _basePedestalDim = new THREE.Color('#0c0f16');
const _tmpCol = new THREE.Color();

/**
 * ACT 04 — SOUND PLAZA: RECOVERED ARCHITECTURAL MUSEUM ROTUNDA & 5-PRODUCT STAGE
 * Synthesizes:
 * - Historical Honed Basalt Museum Rotunda Floor, Concentric Machined Brass Inlays,
 *   8 Radial Brass Spokes, Overhead Compression Oculus Halo, and 16 Slender Bronze
 *   Colonnade Fins (rendered via GPU InstancedMesh = 3 draw calls total).
 * - Curated 5-Product Desktop Stage Curve (center dominant 1.22x + 2 left + 2 right)
 *   and 3-Product Mobile Composition (center dominant 1.26x + 1 left + 1 right).
 * - Per-product physical bounding-box normalization (PRODUCT_BOUNDS) for display scale,
 *   vertical seating, plinth pad width/aspect, and dynamic 360° light tracking.
 */
export const Exhibition: React.FC<ExhibitionProps> = ({
  activeCategory,
  currentExhibit,
  focusedIndex,
  focusFinish,
  focusCutaway,
  onFocusProduct,
  onSelectExhibit,
  dragRotationRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const plinthRefs = useRef<(THREE.Group | null)[]>([]);
  const speakerRefs = useRef<(THREE.Group | null)[]>([]);
  const ringMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const shaftMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  const finsMeshRef = useRef<THREE.InstancedMesh>(null);
  const finLightsMeshRef = useRef<THREE.InstancedMesh>(null);
  const spokesMeshRef = useRef<THREE.InstancedMesh>(null);

  const smoothActiveCoordRef = useRef<number>(0);
  const hoverAmountsRef = useRef<number[]>(ALPHA_PRODUCTS.map(() => 0));
  const illuminationRef = useRef<number[]>(ALPHA_PRODUCTS.map((_, i) => (i === 0 ? 1 : 0.25)));
  const lastClickTimeRef = useRef<number>(0);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const stoneMaps = useMemo(() => getStoneConcreteMaps(), []);
  const brushedNormal = useMemo(() => getBrushedNormalTexture(), []);

  // Populate static GPU instanced transforms once for colonnade fins, light channels & radial spokes
  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (finsMeshRef.current && finLightsMeshRef.current) {
      for (let fi = 0; fi < COLONNADE_COUNT; fi++) {
        const fAngle = (fi / COLONNADE_COUNT) * Math.PI * 2;
        const fx = EXHIBITION_CENTER.x + COLONNADE_RADIUS * Math.cos(fAngle);
        const fz = EXHIBITION_CENTER.z + COLONNADE_RADIUS * Math.sin(fAngle);
        const rotY = -fAngle + Math.PI / 2;

        // Slender architectural bronze fin facing inward toward EXHIBITION_CENTER
        dummy.position.set(fx, 2.75, fz);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        finsMeshRef.current.setMatrixAt(fi, dummy.matrix);

        // Warm sodium vertical channel recessed on inward edge of fin
        const inwardR = COLONNADE_RADIUS - 0.215;
        dummy.position.set(
          EXHIBITION_CENTER.x + inwardR * Math.cos(fAngle),
          2.75,
          EXHIBITION_CENTER.z + inwardR * Math.sin(fAngle)
        );
        dummy.rotation.set(0, rotY, 0);
        dummy.updateMatrix();
        finLightsMeshRef.current.setMatrixAt(fi, dummy.matrix);
      }
      finsMeshRef.current.instanceMatrix.needsUpdate = true;
      finLightsMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (spokesMeshRef.current) {
      for (let si = 0; si < SPOKE_COUNT; si++) {
        const sAng = (si / SPOKE_COUNT) * Math.PI * 2;
        dummy.position.set(
          EXHIBITION_CENTER.x + Math.cos(sAng) * 7.8,
          0.025,
          EXHIBITION_CENTER.z + Math.sin(sAng) * 7.8
        );
        dummy.rotation.set(0, -sAng, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        spokesMeshRef.current.setMatrixAt(si, dummy.matrix);
      }
      spokesMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useEffect(() => {
    world.exhibition.hoveredIdx = hoveredIdx ?? -1;
    return () => {
      world.exhibition.hoveredIdx = -1;
    };
  }, [hoveredIdx]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = world.progress;
    const isVisible =
      (p >= EXHIBITION_START - 0.038 && p <= EXHIBITION_END + 0.04) || p > 0.96;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    // Continuous active angle coordinate [0..7] smoothly tracking scroll OR focused inspection product
    const targetCoord =
      world.focus.active && focusedIndex >= 0
        ? focusedIndex
        : p >= EXHIBITION_START && p <= EXHIBITION_END
        ? exhibitProgressAt(p)
        : currentExhibit;

    smoothActiveCoordRef.current = THREE.MathUtils.damp(
      smoothActiveCoordRef.current,
      targetCoord,
      8.5,
      dt
    );
    const activeCoord = smoothActiveCoordRef.current;
    world.exhibition.activeCoord = activeCoord;
    const activePhi = Math.PI / 2 + activeCoord * (Math.PI / 4);

    // Desktop presents curated 5-product showroom stage; Mobile frames 3 products so center stays dominant
    const maxVisibleDist = world.isMobile ? 1.38 : 2.48;

    for (let i = 0; i < ALPHA_PRODUCTS.length; i++) {
      const prod = ALPHA_PRODUCTS[i];
      const bounds = getProductBounds(prod.id);
      const matches = activeCategory === 'all' || prod.category === activeCategory;

      // Signed shortest circular angular difference in [-4..+4]
      let signedDiff = i - activeCoord;
      while (signedDiff > 4) signedDiff -= 8;
      while (signedDiff < -4) signedDiff += 8;
      const dist = Math.abs(signedDiff);

      // Continuous position-based lighting hierarchy:
      // Center (0) -> 1.00 | 1st L/R (1) -> 0.62 | 2nd L/R (2) -> 0.38 | Far (3+) -> 0.16
      const positionIllum = matches
        ? Math.max(0.16, Math.pow(0.62, Math.pow(dist, 0.95)))
        : 0.08;

      const isHov =
        hoveredIdx === i && world.station === 'exhibition' && !world.focus.active;
      hoverAmountsRef.current[i] = THREE.MathUtils.damp(
        hoverAmountsRef.current[i],
        isHov ? 1 : 0,
        8,
        dt
      );
      const hov = hoverAmountsRef.current[i];

      // Focus isolation dims non-focused neighbors gently so inspected speaker owns the room
      const focusFactor =
        world.focus.active && focusedIndex >= 0
          ? i === focusedIndex
            ? 1.16
            : 0.2
          : 1.0;

      const finalIllum = Math.min(1.2, (positionIllum + hov * 0.42) * focusFactor);
      illuminationRef.current[i] = finalIllum;

      const rawPhi = Math.PI / 2 + i * (Math.PI / 4);
      let targetPx = EXHIBITION_CENTER.x + EXHIBITION_PLINTH_RADIUS * Math.cos(rawPhi);
      let targetPz = EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS * Math.sin(rawPhi);

      if (!world.focus.active) {
        const fwdX = Math.cos(activePhi);
        const fwdZ = Math.sin(activePhi);
        const rightX = -Math.sin(activePhi);
        const rightZ = Math.cos(activePhi);

        const absD = Math.abs(signedDiff);
        const sign = Math.sign(signedDiff);
        const step1 = (world.isMobile ? 1.62 : 1.98) * bounds.arcWidthWeight;
        const step2 = world.isMobile ? 1.45 : 1.64;
        const lateral =
          sign * (absD <= 1 ? absD * step1 : step1 + (absD - 1) * step2);
        const depthStep = Math.pow(absD, 1.24) * (world.isMobile ? 1.28 : 1.14);
        const forwardR = EXHIBITION_PLINTH_RADIUS - depthStep;

        targetPx = EXHIBITION_CENTER.x + fwdX * forwardR + rightX * lateral;
        targetPz = EXHIBITION_CENTER.z + fwdZ * forwardR + rightZ * lateral;
      }

      const plinth = plinthRefs.current[i];
      if (plinth) {
        const inFrontArc = world.focus.active || dist <= maxVisibleDist;
        const centerLift = Math.max(0, 1 - dist * 0.42) * 0.18;
        const targetY = matches && inFrontArc ? centerLift + hov * 0.08 : -2.65;
        plinth.position.x = THREE.MathUtils.damp(plinth.position.x, targetPx, 10, dt);
        plinth.position.y = THREE.MathUtils.damp(plinth.position.y, targetY, 9, dt);
        plinth.position.z = THREE.MathUtils.damp(plinth.position.z, targetPz, 10, dt);
        plinth.visible = plinth.position.y > -2.15;
      }

      const spk = speakerRefs.current[i];
      if (spk) {
        // Face the camera along the active showroom axis with subtle gallery toe-in
        const faceRotY = world.focus.active
          ? -rawPhi + Math.PI / 2
          : -activePhi + Math.PI / 2 - signedDiff * 0.16;
        const hoverTurn = hov * 0.2;
        spk.rotation.y = THREE.MathUtils.damp(spk.rotation.y, faceRotY + hoverTurn, 8, dt);

        const targetLiftY = 0.715 + bounds.yOffset + hov * 0.1;
        spk.position.y = THREE.MathUtils.damp(spk.position.y, targetLiftY, 9, dt);

        // Dominant center product (1.22x desktop / 1.26x mobile), 1st L/R (0.94x), 2nd L/R (0.80x)
        const centerPeak = world.isMobile ? 1.26 : 1.22;
        const hierarchyScale = world.focus.active
          ? 1.04
          : dist < 0.5
          ? centerPeak - dist * 0.42
          : dist < 1.5
          ? 0.94 - (dist - 1) * 0.14
          : dist < 2.5
          ? 0.8 - (dist - 2) * 0.1
          : 0.65;
        const targetScale = hierarchyScale + hov * 0.06;
        const nextScale = THREE.MathUtils.damp(spk.scale.x, targetScale, 9, dt);
        spk.scale.setScalar(nextScale);
      }

      const ringMat = ringMatRefs.current[i];
      if (ringMat) {
        ringMat.emissiveIntensity = 0.06 + finalIllum * 0.48;
      }

      const pedMat = shaftMatRefs.current[i];
      if (pedMat) {
        _tmpCol.copy(_basePedestalDim).lerp(_basePedestalActive, Math.min(1, finalIllum));
        pedMat.color.copy(_tmpCol);
        pedMat.envMapIntensity = 0.38 + finalIllum * 1.25;
      }
    }
  });

  const handlePlinthClick = (i: number) => (e: ThreeEvent<MouseEvent>) => {
    if (world.station !== 'exhibition' || world.focus.active) return;
    e.stopPropagation();
    const now = performance.now();
    if (now - lastClickTimeRef.current < 300) return;
    lastClickTimeRef.current = now;
    setWorldCursor(null);
    acousticEngine.playClick(620);

    if (i === currentExhibit) {
      // Clicking the active center product or its stand opens dedicated 3D inspection
      onFocusProduct(i);
    } else {
      // Clicking a neighboring product or its stand smoothly centers and selects it
      onSelectExhibit(i);
    }
  };

  const handlePlinthOver = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    if (world.station !== 'exhibition' || world.focus.active) return;
    e.stopPropagation();
    setHoveredIdx(i);
    setWorldCursor(i === currentExhibit ? 'INSPECT' : 'SELECT');
  };

  const handlePlinthOut = () => {
    setHoveredIdx(null);
    setWorldCursor(null);
  };

  const activeIdx =
    world.focus.active && focusedIndex >= 0 ? focusedIndex : currentExhibit;

  return (
    <group ref={groupRef}>
      {/* Recovered Honed Basalt Museum Rotunda Floor */}
      <mesh
        position={[EXHIBITION_CENTER.x, 0.018, EXHIBITION_CENTER.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[15.8, 72]} />
        <meshStandardMaterial
          color="#0c1018"
          map={stoneMaps.map}
          roughnessMap={stoneMaps.roughnessMap}
          normalMap={stoneMaps.normalMap}
          metalness={0.28}
          roughness={0.62}
        />
      </mesh>

      {/* Concentric Machined Brass Floor Expansion Inlay Rings */}
      {[3.8, 5.4, 8.8, 12.2].map((r, ri) => (
        <mesh
          key={`inlay-ring-${ri}`}
          position={[EXHIBITION_CENTER.x, 0.024, EXHIBITION_CENTER.z]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[r, 0.011, 8, 96]} />
          <meshStandardMaterial color="#8d6b41" metalness={0.92} roughness={0.22} />
        </mesh>
      ))}

      {/* Instanced 8 Radial Brass Gallery Spokes (1 Draw Call) */}
      <instancedMesh ref={spokesMeshRef} args={[undefined, undefined, SPOKE_COUNT]}>
        <boxGeometry args={[8.2, 0.006, 0.018]} />
        <meshStandardMaterial color="#7a5b37" metalness={0.9} roughness={0.25} />
      </instancedMesh>

      {/* Recessed Circular Gallery Plinth Track */}
      <mesh
        position={[EXHIBITION_CENTER.x, 0.026, EXHIBITION_CENTER.z]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry
          args={[EXHIBITION_PLINTH_RADIUS - 0.82, EXHIBITION_PLINTH_RADIUS + 0.82, 96]}
        />
        <meshStandardMaterial
          color="#090c12"
          metalness={0.55}
          roughness={0.44}
        />
      </mesh>
      <mesh
        position={[EXHIBITION_CENTER.x, 0.03, EXHIBITION_CENTER.z]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[EXHIBITION_PLINTH_RADIUS, 0.014, 10, 96]} />
        <meshStandardMaterial
          color="#8f6d43"
          metalness={0.9}
          roughness={0.24}
          emissive={PALETTE.sodium}
          emissiveIntensity={0.26}
        />
      </mesh>

      {/* Outer Rotunda Stepped Curb */}
      <mesh
        position={[EXHIBITION_CENTER.x, 0.04, EXHIBITION_CENTER.z]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[14.85, 15.85, 72]} />
        <meshStandardMaterial color="#0d1018" metalness={0.78} roughness={0.32} />
      </mesh>

      {/* Instanced 16 Slender Bronze Rotunda Colonnade Fins & Embedded Warm Channels (2 Draw Calls) */}
      <instancedMesh
        ref={finsMeshRef}
        args={[undefined, undefined, COLONNADE_COUNT]}
        receiveShadow
      >
        <boxGeometry args={[0.1, 5.5, 0.42]} />
        <meshStandardMaterial color="#1a1e28" metalness={0.84} roughness={0.28} />
      </instancedMesh>
      <instancedMesh ref={finLightsMeshRef} args={[undefined, undefined, COLONNADE_COUNT]}>
        <boxGeometry args={[0.024, 4.9, 0.018]} />
        <meshStandardMaterial
          color={PALETTE.sodium}
          emissive={PALETTE.sodium}
          emissiveIntensity={0.55}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Floating Overhead Architectural Compression Oculus Ring */}
      <mesh
        position={[EXHIBITION_CENTER.x, 5.58, EXHIBITION_CENTER.z]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[COLONNADE_RADIUS, 0.13, 14, 72]} />
        <meshStandardMaterial color="#151923" metalness={0.86} roughness={0.26} />
      </mesh>
      <mesh
        position={[EXHIBITION_CENTER.x, 5.52, EXHIBITION_CENTER.z]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[COLONNADE_RADIUS - 0.08, 0.022, 10, 72]} />
        <meshStandardMaterial
          color={PALETTE.sodium}
          emissive={PALETTE.sodium}
          emissiveIntensity={0.72}
          toneMapped={false}
        />
      </mesh>

      {ALPHA_PRODUCTS.map((product, i) => {
        const phi = Math.PI / 2 + i * (Math.PI / 4);
        const px = EXHIBITION_CENTER.x + EXHIBITION_PLINTH_RADIUS * Math.cos(phi);
        const pz = EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS * sinOrZero(phi);
        const rotY = -phi + Math.PI / 2;

        const bounds = getProductBounds(product.id);
        const [padScaleX, padScaleZ] = bounds.plinthPadScale;

        const isFocused = world.focus.active && focusedIndex === i;
        const activeFinish = isFocused ? focusFinish : product.defaultFinish;
        const finishCfg =
          FINISH_CONFIGS.find((f) => f.id === activeFinish) ?? FINISH_CONFIGS[0];
        const matches =
          activeCategory === 'all' || product.category === activeCategory;
        const isHovered = hoveredIdx === i;
        const isActive = i === activeIdx;
        const rawDiff = Math.abs(i - activeIdx);
        const dist = Math.min(rawDiff, ALPHA_PRODUCTS.length - rawDiff);
        const showShaft = (isFocused || isHovered || isActive) && matches;

        return (
          <group
            key={product.id}
            ref={(el) => {
              plinthRefs.current[i] = el;
            }}
            position={[px, 0, pz]}
            onClick={handlePlinthClick(i)}
            onPointerOver={handlePlinthOver(i)}
            onPointerOut={handlePlinthOut}
          >
            {/* Full-Unit Interactive Hit Volume (Stand + Product + Selection Area) */}
            <mesh position={[0, 1.15, 0]} scale={[padScaleX, 1, padScaleZ]} visible={false}>
              <cylinderGeometry args={[1.18, 1.18, 2.35, 16]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            {/* Proportionate Architectural Showroom Plinth (Bounds-Scaled Pad for Wide Bars & Stereo Pairs) */}
            <group rotation={[0, rotY, 0]} scale={[padScaleX, 1, padScaleZ]}>
              <mesh position={[0, 0.04, 0]} receiveShadow>
                <cylinderGeometry args={[0.92, 0.98, 0.08, 48]} />
                <meshStandardMaterial
                  color={matches ? '#10141d' : '#080a0f'}
                  metalness={0.84}
                  roughness={0.28}
                />
              </mesh>
              {/* Recessed Warm Bronze Shadow-Gap Reveal */}
              <mesh position={[0, 0.12, 0]}>
                <cylinderGeometry args={[0.72, 0.74, 0.08, 36]} />
                <meshStandardMaterial
                  color="#745636"
                  metalness={0.92}
                  roughness={0.22}
                />
              </mesh>
              {/* Honed Obsidian & Brushed Metal Display Column */}
              <mesh position={[0, 0.41, 0]} receiveShadow>
                <cylinderGeometry args={[0.84, 0.88, 0.5, 48]} />
                <meshStandardMaterial
                  ref={(el) => {
                    shaftMatRefs.current[i] = el;
                  }}
                  color={matches ? '#181d28' : '#0b0d12'}
                  normalMap={brushedNormal}
                  metalness={0.82}
                  roughness={0.24}
                />
              </mesh>
              {/* Top Acoustic Isolation Pad */}
              <mesh position={[0, 0.68, 0]}>
                <cylinderGeometry args={[0.8, 0.84, 0.04, 48]} />
                <meshStandardMaterial
                  color="#0e1118"
                  metalness={0.78}
                  roughness={0.32}
                />
              </mesh>

              {/* Machined Bevel Finish Ring */}
              <mesh position={[0, 0.702, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.81, 0.013, 14, 48]} />
                <meshStandardMaterial
                  ref={(el) => {
                    ringMatRefs.current[i] = el;
                  }}
                  color={finishCfg.ringColor}
                  metalness={0.92}
                  roughness={0.2}
                  emissive={finishCfg.ringColor}
                  emissiveIntensity={0.26}
                />
              </mesh>
            </group>

            <BlobShadow
              position={[0, 0.71, 0]}
              size={1.55 * Math.max(padScaleX, padScaleZ)}
              opacity={0.62}
            />

            {/* Bounds-Normalized Speaker Object */}
            <group
              ref={(el) => {
                speakerRefs.current[i] = el;
              }}
              position={[0, 0.715 + bounds.yOffset, 0]}
              rotation={[0, rotY, 0]}
            >
              {isFocused ? (
                <TransducerModel
                  productId={product.id}
                  finish={focusFinish}
                  grilleMaterial="anodized"
                  formFactor={product.formFactor}
                  scale={bounds.plinthScale}
                  position={[
                    0,
                    product.formFactor === 'soundbar'
                      ? 0.24
                      : product.formFactor === 'portable'
                      ? 0.36
                      : 0.72,
                    0,
                  ]}
                  getExplosion={() => (focusCutaway ? 0.92 : 0)}
                  explosionScale={1.32}
                  enclosureLift={1.15}
                  diagonalFan
                  dragRotationRef={dragRotationRef}
                  isReducedMotion={world.reduced}
                />
              ) : (
                <SpeakerLite
                  productId={product.id}
                  formFactor={product.formFactor}
                  finish={product.defaultFinish}
                  isAccessory={product.category === 'accessories'}
                  scale={bounds.plinthScale}
                  highlight={isHovered ? 0.85 : isActive ? 0.5 : 0}
                  illuminationRef={illuminationRef}
                  plinthIndex={i}
                />
              )}
            </group>

            {/* Low-Profile Angled Architectural Spec Plaque Integrated on Front Edge */}
            {matches && !isFocused && dist <= (world.isMobile ? 1.2 : 2.2) && (
              <group position={[0, 0.44, 0]} rotation={[0, rotY, 0]}>
                <group position={[0, 0, 0.86 * padScaleZ]} rotation={[-0.18, 0, 0]}>
                  <mesh>
                    <boxGeometry args={[1.04, 0.24, 0.016]} />
                    <meshStandardMaterial
                      color="#0a0d13"
                      metalness={0.84}
                      roughness={0.3}
                    />
                  </mesh>
                  <WorldText
                    position={[0, 0.036, 0.014]}
                    fontSize={0.058}
                    letterSpacing={0.08}
                    color={isActive || isHovered ? PALETTE.bone : '#9ea5b2'}
                    opacity={isActive || isHovered ? 0.96 : 0.68}
                  >
                    {product.name.replace('ALPHA ', '').toUpperCase()}
                  </WorldText>
                  <WorldText
                    position={[0, -0.044, 0.014]}
                    fontSize={0.045}
                    letterSpacing={0.12}
                    color={isHovered ? PALETTE.sodium : '#8c94a3'}
                    opacity={isActive || isHovered ? 0.92 : 0.58}
                  >
                    {isHovered
                      ? isActive
                        ? `INSPECT · $${product.price}`
                        : `SELECT · $${product.price}`
                      : `$${product.price}`}
                  </WorldText>
                </group>
              </group>
            )}

            {showShaft && (
              <LightShaft
                position={[0, 4.4, 0]}
                scale={[0.85 * padScaleX, 0.95, 0.85 * padScaleZ]}
                color={isHovered ? PALETTE.bone : finishCfg.ringColor}
                intensity={isFocused ? 0.24 : isHovered ? 0.2 : 0.11}
              />
            )}
          </group>
        );
      })}
    </group>
  );
};

function sinOrZero(phi: number): number {
  return Math.sin(phi);
}
