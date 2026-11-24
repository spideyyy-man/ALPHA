import React, { useRef, useState } from 'react';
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

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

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

    for (let i = 0; i < ALPHA_PRODUCTS.length; i++) {
      const prod = ALPHA_PRODUCTS[i];
      const matches = activeCategory === 'all' || prod.category === activeCategory;

      // Circular angular separation [0..4]
      const rawDiff = Math.abs(i - activeCoord);
      const dist = Math.min(rawDiff, ALPHA_PRODUCTS.length - rawDiff);

      // Smooth continuous falloff: 0 -> 1.0, 1 -> 0.53, 2 -> 0.28, 3 -> 0.15, 4 -> 0.14
      const positionIllum = matches
        ? Math.max(0.14, Math.pow(0.53, Math.pow(dist, 1.02)))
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

      const finalIllum = Math.min(1.18, (positionIllum + hov * 0.44) * focusFactor);
      illuminationRef.current[i] = finalIllum;

      const plinth = plinthRefs.current[i];
      if (plinth) {
        const centerLift = Math.max(0, 1 - dist * 0.9) * 0.24;
        const targetY = matches ? centerLift + hov * 0.08 : -1.2;
        plinth.position.y = THREE.MathUtils.damp(plinth.position.y, targetY, 7, dt);
      }

      const spk = speakerRefs.current[i];
      if (spk) {
        const phi = Math.PI / 2 + i * (Math.PI / 4);
        const baseRotY = -phi + Math.PI / 2;
        const hoverTurn = hov * 0.26;
        spk.rotation.y = THREE.MathUtils.damp(spk.rotation.y, baseRotY + hoverTurn, 8, dt);

        const targetLiftY = 1.14 + hov * 0.13;
        spk.position.y = THREE.MathUtils.damp(spk.position.y, targetLiftY, 9, dt);

        const targetScale = 1 + hov * 0.065;
        const nextScale = THREE.MathUtils.damp(spk.scale.x, targetScale, 9, dt);
        spk.scale.setScalar(nextScale);
      }

      const ringMat = ringMatRefs.current[i];
      if (ringMat) {
        ringMat.emissiveIntensity = 0.08 + finalIllum * 1.48;
      }

      const pedMat = shaftMatRefs.current[i];
      if (pedMat) {
        _tmpCol.copy(_basePedestalDim).lerp(_basePedestalActive, Math.min(1, finalIllum));
        pedMat.color.copy(_tmpCol);
        pedMat.envMapIntensity = 0.3 + finalIllum * 1.15;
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
    setWorldCursor(null);
    acousticEngine.playClick(620);
    if (i === currentExhibit) {
      onFocusProduct(i);
    } else {
      // Smoothly rotate carousel to tapped/clicked product and inspect it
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
      {/* Brushed Dark Basalt Plaza Disc */}
      <mesh
        position={[EXHIBITION_CENTER.x, 0.02, EXHIBITION_CENTER.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[13.6, 72]} />
        <meshStandardMaterial
          color="#101520"
          metalness={0.62}
          roughness={0.38}
        />
      </mesh>

      {/* Outer Hairline Cobalt Architectural Ring + Inner Subtle Calibration Ring */}
      <mesh
        position={[EXHIBITION_CENTER.x, 0.032, EXHIBITION_CENTER.z]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[10.2, 0.032, 16, 96]} />
        <meshStandardMaterial
          color={PALETTE.cobalt}
          emissive={PALETTE.cobalt}
          emissiveIntensity={1.25}
          toneMapped={false}
        />
      </mesh>
      <mesh
        position={[EXHIBITION_CENTER.x, 0.03, EXHIBITION_CENTER.z]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[EXHIBITION_PLINTH_RADIUS, 0.015, 10, 96]} />
        <meshStandardMaterial
          color={PALETTE.sodium}
          emissive={PALETTE.sodium}
          emissiveIntensity={0.42}
          toneMapped={false}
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
        const showShaft = (isFocused || isHovered || isActive) && matches;

        return (
          <group
            key={product.id}
            ref={(el) => {
              plinthRefs.current[i] = el;
            }}
            position={[px, 0, pz]}
          >
            {/* Solid Two-Tier Architectural Museum Pedestal */}
            <mesh position={[0, 0.11, 0]} receiveShadow>
              <cylinderGeometry args={[1.08, 1.15, 0.22, 36]} />
              <meshStandardMaterial
                color={matches ? '#11151f' : '#090b10'}
                metalness={0.82}
                roughness={0.28}
              />
            </mesh>
            <mesh
              position={[0, 0.65, 0]}
              onClick={handlePlinthClick(i)}
              onPointerOver={handlePlinthOver(i)}
              onPointerOut={handlePlinthOut}
              receiveShadow
            >
              <cylinderGeometry args={[0.9, 0.98, 0.9, 36]} />
              <meshStandardMaterial
                ref={(el) => {
                  shaftMatRefs.current[i] = el;
                }}
                color={matches ? '#181d28' : '#0b0d12'}
                metalness={0.78}
                roughness={0.28}
              />
            </mesh>

            {/* Plinth Emissive Finish Ring (continuously driven by angular distance + hover) */}
            <mesh position={[0, 1.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.88, 0.02, 12, 42]} />
              <meshStandardMaterial
                ref={(el) => {
                  ringMatRefs.current[i] = el;
                }}
                color={finishCfg.ringColor}
                emissive={finishCfg.ringColor}
                emissiveIntensity={0.4}
                toneMapped={false}
              />
            </mesh>

            <BlobShadow position={[0, 1.12, 0]} size={1.65} opacity={0.62} />

            {/* Speaker Object (smooth hover elevation/scale + continuous position illumination) */}
            <group
              ref={(el) => {
                speakerRefs.current[i] = el;
              }}
              position={[0, 1.14, 0]}
              rotation={[0, rotY, 0]}
              onClick={handlePlinthClick(i)}
              onPointerOver={handlePlinthOver(i)}
              onPointerOut={handlePlinthOut}
            >
              {isFocused ? (
                <TransducerModel
                  productId={product.id}
                  finish={focusFinish}
                  grilleMaterial="anodized"
                  formFactor={product.formFactor}
                  scale={product.formFactor === 'soundbar' ? 0.5 : 0.62}
                  position={[0, 0.66, 0]}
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
                      ? 0.46
                      : product.id === 'alpha-studio-duo'
                      ? 0.5
                      : 0.56
                  }
                  highlight={isHovered ? 0.85 : isActive ? 0.5 : 0}
                  illuminationRef={illuminationRef}
                  plinthIndex={i}
                />
              )}
            </group>

            {/* Refined Etched Museum Plaque Nameplate (crisp slender scale — fixes blocky 3D text) */}
            {(isActive || isHovered) && matches && !isFocused && (
              <group position={[0, 0.64, 0]} rotation={[0, rotY, 0]}>
                <mesh position={[0, 0, 0.985]}>
                  <boxGeometry args={[1.18, 0.28, 0.018]} />
                  <meshStandardMaterial
                    color="#0a0d13"
                    metalness={0.82}
                    roughness={0.32}
                  />
                </mesh>
                {/* Thin top brass accent hairline on plaque */}
                <mesh position={[0, 0.135, 0.996]}>
                  <boxGeometry args={[0.92, 0.008, 0.008]} />
                  <meshStandardMaterial
                    color={finishCfg.ringColor}
                    emissive={finishCfg.ringColor}
                    emissiveIntensity={isHovered ? 1.4 : 0.75}
                    toneMapped={false}
                  />
                </mesh>
                <WorldText
                  position={[0, 0.032, 1.005]}
                  fontSize={0.072}
                  letterSpacing={0.09}
                  color={PALETTE.bone}
                  opacity={0.96}
                >
                  {product.name.replace('ALPHA ', '').toUpperCase()}
                </WorldText>
                <WorldText
                  position={[0, -0.058, 1.005]}
                  fontSize={0.052}
                  letterSpacing={0.14}
                  color={isHovered ? PALETTE.sodium : '#9ea5b2'}
                  opacity={0.92}
                >
                  {isHovered ? `INSPECT · $${product.price}` : `$${product.price}`}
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
