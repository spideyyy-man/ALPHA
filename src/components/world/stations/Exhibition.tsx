import React, { useRef, useState, useMemo } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { ALPHA_PRODUCTS, FINISH_CONFIGS } from '../../../data/productData';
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

const _basePedestalActive = new THREE.Color('#202634');
const _basePedestalDim = new THREE.Color('#0c0f16');
const _tmpCol = new THREE.Color();

/**
 * ACT 04 — SOUND PLAZA: DYNAMIC POSITION-BASED 3D EXHIBITION CAROUSEL
 * - Continuous distance-weighted illumination hierarchy around the 8-product ring:
 *     Center (d=0): full key spotlight + fill + rim + reflection intensity (1.0)
 *     Immediate neighbors (d=1): softly attenuated (~0.52)
 *     Second neighbors (d=2): atmospheric dimmed (~0.27)
 *     Far arc (d>=3): subtle silhouetted presence (~0.14)
 * - Premium hover physics: vertical float lift, controlled scale, secondary hover light glide,
 *   refined engraved nameplate reveal, and direct click/tap inspection.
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
  const spotRef = useRef<THREE.SpotLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const hoverLightRef = useRef<THREE.PointLight>(null);
  const spotTarget = useRef(new THREE.Object3D());

  const smoothActiveCoordRef = useRef<number>(0);
  const hoverAmountsRef = useRef<number[]>(ALPHA_PRODUCTS.map(() => 0));
  const illuminationRef = useRef<number[]>(ALPHA_PRODUCTS.map((_, i) => (i === 0 ? 1 : 0.25)));
  const lastClickTimeRef = useRef<number>(0);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const stoneMaps = useMemo(() => getStoneConcreteMaps(), []);
  const brushedNormal = useMemo(() => getBrushedNormalTexture(), []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = world.progress;
    const isVisible = (p >= EXHIBITION_START - 0.035 && p <= EXHIBITION_END + 0.04) || p > 0.96;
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
    const activePhi = Math.PI / 2 + activeCoord * (Math.PI / 4);

    for (let i = 0; i < ALPHA_PRODUCTS.length; i++) {
      const prod = ALPHA_PRODUCTS[i];
      const matches = activeCategory === 'all' || prod.category === activeCategory;

      // Signed shortest circular angular difference in [-4..+4]
      let signedDiff = i - activeCoord;
      while (signedDiff > 4) signedDiff -= 8;
      while (signedDiff < -4) signedDiff += 8;
      const dist = Math.abs(signedDiff);

      // Continuous position-based lighting falloff:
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
            ? 1.15
            : 0.22
          : 1.0;

      const finalIllum = Math.min(1.18, (positionIllum + hov * 0.42) * focusFactor);
      illuminationRef.current[i] = finalIllum;

      // Curated 5-Product Showroom Stage Curve:
      // Center product sits at r = EXHIBITION_PLINTH_RADIUS (5.05m from camera, dominant scale);
      // 1st L/R sit at ±1.92m lateral, stepped 1.12m back; 2nd L/R sit at ±3.55m lateral, stepped 2.65m back.
      // Products with dist > 2.45 recess smoothly below the stage so zero background pedestals scatter the view.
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
        const lateral =
          sign * (absD <= 1 ? absD * 1.92 : 1.92 + (absD - 1) * 1.62);
        const depthStep = Math.pow(absD, 1.24) * 1.14;
        const forwardR = EXHIBITION_PLINTH_RADIUS - depthStep;

        targetPx = EXHIBITION_CENTER.x + fwdX * forwardR + rightX * lateral;
        targetPz = EXHIBITION_CENTER.z + fwdZ * forwardR + rightZ * lateral;
      }

      const plinth = plinthRefs.current[i];
      if (plinth) {
        const inFrontArc = world.focus.active || dist <= 2.48;
        const centerLift = Math.max(0, 1 - dist * 0.42) * 0.18;
        const targetY = matches && inFrontArc ? centerLift + hov * 0.08 : -2.6;
        plinth.position.x = THREE.MathUtils.damp(plinth.position.x, targetPx, 10, dt);
        plinth.position.y = THREE.MathUtils.damp(plinth.position.y, targetY, 9, dt);
        plinth.position.z = THREE.MathUtils.damp(plinth.position.z, targetPz, 10, dt);
        plinth.visible = plinth.position.y > -2.1;
      }

      const spk = speakerRefs.current[i];
      if (spk) {
        // Face the camera along the active showroom axis with a subtle inward gallery toe-in
        const faceRotY = world.focus.active
          ? -rawPhi + Math.PI / 2
          : -activePhi + Math.PI / 2 - signedDiff * 0.16;
        const hoverTurn = hov * 0.22;
        spk.rotation.y = THREE.MathUtils.damp(spk.rotation.y, faceRotY + hoverTurn, 8, dt);

        const targetLiftY = 0.72 + hov * 0.11;
        spk.position.y = THREE.MathUtils.damp(spk.position.y, targetLiftY, 9, dt);

        // Dominant center product (1.22x), 1st L/R (0.94x), 2nd L/R (0.80x)
        const hierarchyScale = world.focus.active
          ? 1.0
          : dist < 0.5
          ? 1.22 - dist * 0.42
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
        ringMat.emissiveIntensity = 0.05 + finalIllum * 0.45;
      }

      const pedMat = shaftMatRefs.current[i];
      if (pedMat) {
        _tmpCol.copy(_basePedestalDim).lerp(_basePedestalActive, Math.min(1, finalIllum));
        pedMat.color.copy(_tmpCol);
        pedMat.envMapIntensity = 0.35 + finalIllum * 1.2;
      }
    }

    // Continuous smooth key spotlight, front modeling fill, and back rim following active coordinate
    const phi = Math.PI / 2 + activeCoord * (Math.PI / 4);
    const tx = EXHIBITION_CENTER.x + EXHIBITION_PLINTH_RADIUS * Math.cos(phi);
    const tz = EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS * Math.sin(phi);

    if (spotRef.current) {
      spotRef.current.position.x = THREE.MathUtils.damp(
        spotRef.current.position.x,
        tx + Math.cos(phi) * 2.9,
        7,
        dt
      );
      spotRef.current.position.z = THREE.MathUtils.damp(
        spotRef.current.position.z,
        tz + Math.sin(phi) * 2.9,
        7,
        dt
      );
      spotRef.current.intensity = THREE.MathUtils.damp(
        spotRef.current.intensity,
        world.focus.active ? 88 : 74,
        5,
        dt
      );
      spotTarget.current.position.set(tx, 1.6, tz);
      spotTarget.current.updateMatrixWorld();
    }

    if (fillLightRef.current) {
      fillLightRef.current.position.x = THREE.MathUtils.damp(
        fillLightRef.current.position.x,
        tx + Math.cos(phi) * 3.8,
        7,
        dt
      );
      fillLightRef.current.position.z = THREE.MathUtils.damp(
        fillLightRef.current.position.z,
        tz + Math.sin(phi) * 3.8,
        7,
        dt
      );
      fillLightRef.current.intensity = THREE.MathUtils.damp(
        fillLightRef.current.intensity,
        world.focus.active ? 34 : 26,
        5,
        dt
      );
    }

    if (rimLightRef.current) {
      rimLightRef.current.position.x = THREE.MathUtils.damp(
        rimLightRef.current.position.x,
        tx - Math.cos(phi) * 2.6,
        7,
        dt
      );
      rimLightRef.current.position.z = THREE.MathUtils.damp(
        rimLightRef.current.position.z,
        tz - Math.sin(phi) * 2.6,
        7,
        dt
      );
    }

    // Secondary hover accent light smoothly glides to hovered plinth
    if (hoverLightRef.current) {
      const hovActive =
        hoveredIdx !== null && world.station === 'exhibition' && !world.focus.active;
      if (hovActive && hoveredIdx !== null) {
        const hPhi = Math.PI / 2 + hoveredIdx * (Math.PI / 4);
        const hx = EXHIBITION_CENTER.x + (EXHIBITION_PLINTH_RADIUS + 2.4) * Math.cos(hPhi);
        const hz = EXHIBITION_CENTER.z + (EXHIBITION_PLINTH_RADIUS + 2.4) * Math.sin(hPhi);
        hoverLightRef.current.position.x = THREE.MathUtils.damp(hoverLightRef.current.position.x, hx, 10, dt);
        hoverLightRef.current.position.z = THREE.MathUtils.damp(hoverLightRef.current.position.z, hz, 10, dt);
        hoverLightRef.current.intensity = THREE.MathUtils.damp(hoverLightRef.current.intensity, 28, 8, dt);
      } else {
        hoverLightRef.current.intensity = THREE.MathUtils.damp(hoverLightRef.current.intensity, 0, 8, dt);
      }
    }
  });

  const handlePlinthClick = (i: number) => (e: ThreeEvent<MouseEvent>) => {
    if (world.station !== 'exhibition' || world.focus.active) return;
    e.stopPropagation();
    const now = performance.now();
    if (now - lastClickTimeRef.current < 320) return;
    lastClickTimeRef.current = now;
    setWorldCursor(null);
    acousticEngine.playClick(620);
    if (i === currentExhibit) {
      onFocusProduct(i);
    } else {
      // Smoothly rotate carousel to tapped/clicked product or stand and open its inspection
      onSelectExhibit(i);
      onFocusProduct(i);
    }
  };

  const handlePlinthOver = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    if (world.station !== 'exhibition' || world.focus.active) return;
    e.stopPropagation();
    setHoveredIdx(i);
    setWorldCursor('INSPECT');
  };

  const handlePlinthOut = () => {
    setHoveredIdx(null);
    setWorldCursor(null);
  };

  const activeIdx =
    world.focus.active && focusedIndex >= 0 ? focusedIndex : currentExhibit;

  return (
    <group ref={groupRef}>
      {/* Restrained Dark Architectural Showroom Floor (No Oversized Circular Pizza Disc) */}
      <mesh
        position={[EXHIBITION_CENTER.x, 0.015, EXHIBITION_CENTER.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial
          color="#0c0f16"
          map={stoneMaps.map}
          roughnessMap={stoneMaps.roughnessMap}
          normalMap={stoneMaps.normalMap}
          metalness={0.38}
          roughness={0.48}
        />
      </mesh>

      {/* Subtle Warm Bronze Architectural Gallery Track */}
      <mesh
        position={[EXHIBITION_CENTER.x, 0.025, EXHIBITION_CENTER.z]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[EXHIBITION_PLINTH_RADIUS, 0.01, 10, 96]} />
        <meshStandardMaterial
          color="#785a36"
          metalness={0.88}
          roughness={0.26}
          emissive={PALETTE.sodium}
          emissiveIntensity={0.18}
        />
      </mesh>

      {/* Dynamic Focused Product Lighting Hierarchy Rig */}
      <primitive object={spotTarget.current} />
      <spotLight
        ref={spotRef}
        target={spotTarget.current}
        position={[0, 7.6, -42]}
        angle={0.42}
        penumbra={0.82}
        intensity={74}
        distance={26}
        color="#fff6e9"
      />
      <pointLight
        ref={fillLightRef}
        position={[0, 2.7, -41]}
        intensity={26}
        distance={13}
        color="#e4ecfc"
      />
      <pointLight
        ref={rimLightRef}
        position={[0, 3.8, -48]}
        intensity={22}
        distance={12}
        color={PALETTE.sodium}
      />
      <pointLight
        ref={hoverLightRef}
        position={[0, 3.0, -44]}
        intensity={0}
        distance={11}
        color={PALETTE.bone}
      />
      {/* Gentle central atmospheric anchor so distant pedestals remain subtly visible */}
      <pointLight
        position={[EXHIBITION_CENTER.x, 4.4, EXHIBITION_CENTER.z]}
        intensity={12}
        distance={26}
        color="#3b5ea8"
      />

      {ALPHA_PRODUCTS.map((product, i) => {
        const phi = Math.PI / 2 + i * (Math.PI / 4);
        const px = EXHIBITION_CENTER.x + EXHIBITION_PLINTH_RADIUS * Math.cos(phi);
        const pz = EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS * Math.sin(phi);
        const rotY = -phi + Math.PI / 2;

        const isFocused = world.focus.active && focusedIndex === i;
        const activeFinish = isFocused ? focusFinish : product.defaultFinish;
        const finishCfg =
          FINISH_CONFIGS.find((f) => f.id === activeFinish) ??
          FINISH_CONFIGS[0];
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
            {/* Generous Full-Unit Interactive Hit Volume (Stand + Product + Selection Area) */}
            <mesh position={[0, 1.05, 0]} visible={false}>
              <cylinderGeometry args={[1.18, 1.18, 2.2, 16]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            {/* Architectural Showroom Display Plinth (Proportionate 0.68m Height for Dominant Eye-Level Product Framing) */}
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
                color="#6e5233"
                metalness={0.92}
                roughness={0.24}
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

            {/* Machined Bevel Finish Ring (continuously driven by angular distance + hover) */}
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
                emissiveIntensity={0.24}
              />
            </mesh>

            <BlobShadow position={[0, 0.71, 0]} size={1.55} opacity={0.62} />

            {/* Speaker Object (smooth hover elevation/scale + continuous position illumination) */}
            <group
              ref={(el) => {
                speakerRefs.current[i] = el;
              }}
              position={[0, 0.72, 0]}
              rotation={[0, rotY, 0]}
            >
              {isFocused ? (
                <TransducerModel
                  productId={product.id}
                  finish={focusFinish}
                  grilleMaterial="anodized"
                  formFactor={product.formFactor}
                  scale={product.formFactor === 'soundbar' ? 0.54 : 0.68}
                  position={[0, 0.72, 0]}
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
                  scale={
                    product.formFactor === 'soundbar'
                      ? 0.54
                      : product.id === 'alpha-studio-duo'
                      ? 0.58
                      : 0.68
                  }
                  highlight={isHovered ? 0.85 : isActive ? 0.5 : 0}
                  illuminationRef={illuminationRef}
                  plinthIndex={i}
                />
              )}
            </group>

            {/* Low-Profile Angled Architectural Spec Plaque Integrated on Front Edge */}
            {matches && !isFocused && dist <= 2.2 && (
              <group position={[0, 0.44, 0]} rotation={[0, rotY, 0]}>
                <mesh position={[0, 0, 0.86]} rotation={[-0.18, 0, 0]}>
                  <boxGeometry args={[1.02, 0.22, 0.016]} />
                  <meshStandardMaterial
                    color="#0a0d13"
                    metalness={0.84}
                    roughness={0.3}
                  />
                </mesh>
                <WorldText
                  position={[0, 0.025, 0.876]}
                  fontSize={0.06}
                  letterSpacing={0.08}
                  color={isActive || isHovered ? PALETTE.bone : '#9ea5b2'}
                  opacity={isActive || isHovered ? 0.96 : 0.65}
                >
                  {product.name.replace('ALPHA ', '').toUpperCase()}
                </WorldText>
                <WorldText
                  position={[0, -0.048, 0.876]}
                  fontSize={0.045}
                  letterSpacing={0.12}
                  color={isHovered ? PALETTE.sodium : '#7f8796'}
                  opacity={isActive || isHovered ? 0.9 : 0.55}
                >
                  {isHovered ? `SELECT · $${product.price}` : `$${product.price}`}
                </WorldText>
              </group>
            )}

            {showShaft && (
              <LightShaft
                position={[0, 4.4, 0]}
                scale={[0.85, 0.95, 0.85]}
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
