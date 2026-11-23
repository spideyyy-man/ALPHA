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
  exhibitIndexAt,
} from '../../../world/journey';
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
  onFocusProduct: (index: number) => void;
  dragRotationRef: React.MutableRefObject<{ x: number; y: number }>;
}

export const Exhibition: React.FC<ExhibitionProps> = ({
  activeCategory,
  currentExhibit,
  focusedIndex,
  focusFinish,
  onFocusProduct,
  dragRotationRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const plinthRefs = useRef<(THREE.Group | null)[]>([]);
  const speakerRefs = useRef<(THREE.Group | null)[]>([]);
  const spotRef = useRef<THREE.SpotLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);
  const spotTarget = useRef(new THREE.Object3D());
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = world.progress;
    const isVisible = (p >= 0.72 && p <= 0.93) || p > 0.96;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    const activeIdx =
      world.focus.active && focusedIndex >= 0
        ? focusedIndex
        : currentExhibit;

    for (let i = 0; i < ALPHA_PRODUCTS.length; i++) {
      const prod = ALPHA_PRODUCTS[i];
      const matches =
        activeCategory === 'all' || prod.category === activeCategory;
      const plinth = plinthRefs.current[i];
      if (plinth) {
        const targetY = matches ? (i === activeIdx ? 0.22 : 0) : -1.2;
        plinth.position.y = THREE.MathUtils.damp(
          plinth.position.y,
          targetY,
          7,
          dt
        );
      }

      const spk = speakerRefs.current[i];
      if (spk) {
        const phi = Math.PI / 2 + i * (Math.PI / 4);
        const baseRotY = -phi + Math.PI / 2;
        const hoverTurn =
          hoveredIdx === i && world.station === 'exhibition' && !world.focus.active
            ? 0.26
            : 0;
        spk.rotation.y = THREE.MathUtils.damp(
          spk.rotation.y,
          baseRotY + hoverTurn,
          8,
          dt
        );
      }
    }

    // Shared SpotLight + Front Gallery Fill track current/focused plinth
    const phi = Math.PI / 2 + activeIdx * (Math.PI / 4);
    const tx = EXHIBITION_CENTER.x + EXHIBITION_PLINTH_RADIUS * Math.cos(phi);
    const tz = EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS * Math.sin(phi);
    if (spotRef.current) {
      spotRef.current.position.x = THREE.MathUtils.damp(
        spotRef.current.position.x,
        tx + Math.cos(phi) * 2.8,
        6,
        dt
      );
      spotRef.current.position.z = THREE.MathUtils.damp(
        spotRef.current.position.z,
        tz + Math.sin(phi) * 2.8,
        6,
        dt
      );
      spotTarget.current.position.set(tx, 1.5, tz);
      spotTarget.current.updateMatrixWorld();
    }
    if (fillLightRef.current) {
      fillLightRef.current.position.x = THREE.MathUtils.damp(
        fillLightRef.current.position.x,
        tx + Math.cos(phi) * 3.4,
        6,
        dt
      );
      fillLightRef.current.position.z = THREE.MathUtils.damp(
        fillLightRef.current.position.z,
        tz + Math.sin(phi) * 3.4,
        6,
        dt
      );
    }
  });

  const handlePlinthClick = (i: number) => (e: ThreeEvent<MouseEvent>) => {
    if (world.station !== 'exhibition' || world.focus.active) return;
    e.stopPropagation();
    setWorldCursor(null);
    onFocusProduct(i);
  };

  const handlePlinthOver = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    if (world.station !== 'exhibition' || world.focus.active) return;
    e.stopPropagation();
    setHoveredIdx(i);
    setWorldCursor('VIEW');
  };

  const handlePlinthOut = () => {
    setHoveredIdx(null);
    setWorldCursor(null);
  };

  return (
    <group ref={groupRef}>
      {/* Plaza Disc */}
      <mesh
        position={[EXHIBITION_CENTER.x, 0.02, EXHIBITION_CENTER.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[13, 72]} />
        <meshStandardMaterial
          color={PALETTE.ink2}
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>

      {/* Emissive Cobalt Ring Inlay */}
      <mesh
        position={[EXHIBITION_CENTER.x, 0.03, EXHIBITION_CENTER.z]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[10, 0.04, 16, 96]} />
        <meshStandardMaterial
          color={PALETTE.cobalt}
          emissive={PALETTE.cobalt}
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      <primitive object={spotTarget.current} />
      <spotLight
        ref={spotRef}
        target={spotTarget.current}
        position={[0, 7.5, -45]}
        angle={0.55}
        penumbra={0.8}
        intensity={54}
        distance={28}
        color={PALETTE.bone}
      />
      <pointLight
        ref={fillLightRef}
        position={[0, 2.6, -42]}
        intensity={18}
        distance={14}
        color={PALETTE.bone}
      />
      <pointLight
        position={[EXHIBITION_CENTER.x, 4.5, EXHIBITION_CENTER.z]}
        intensity={20}
        distance={28}
        color={PALETTE.cobalt}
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
        const activeIdx =
          world.focus.active && focusedIndex >= 0
            ? focusedIndex
            : currentExhibit;
        const isActive = i === activeIdx;
        const showShaft = isFocused || isHovered || isActive;

        return (
          <group
            key={product.id}
            ref={(el) => {
              plinthRefs.current[i] = el;
            }}
            position={[px, 0, pz]}
          >
            {/* Two-Tier Architectural Pedestal (solid opaque geometry prevents far-side glyph z-bleed) */}
            <mesh position={[0, 0.11, 0]} receiveShadow>
              <cylinderGeometry args={[1.08, 1.14, 0.22, 32]} />
              <meshStandardMaterial
                color={matches ? (isActive ? PALETTE.ink2 : '#0d1016') : '#090b10'}
                metalness={0.8}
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
              <cylinderGeometry args={[0.9, 0.98, 0.9, 32]} />
              <meshStandardMaterial
                color={matches ? (isActive ? PALETTE.graphite : '#13161e') : '#0b0d12'}
                metalness={0.78}
                roughness={0.28}
              />
            </mesh>

            {/* Plinth Emissive Finish Ring */}
            <mesh position={[0, 1.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.88, 0.024, 10, 36]} />
              <meshStandardMaterial
                color={finishCfg.ringColor}
                emissive={finishCfg.ringColor}
                emissiveIntensity={
                  isHovered || isFocused
                    ? 1.4
                    : isActive
                    ? 0.95
                    : matches
                    ? 0.38
                    : 0.12
                }
                toneMapped={false}
              />
            </mesh>

            {/* Blob Shadow on Plinth Top */}
            <BlobShadow position={[0, 1.12, 0]} size={1.65} opacity={0.6} />

            {/* Speaker Object */}
            <group
              ref={(el) => {
                speakerRefs.current[i] = el;
              }}
              position={[0, 1.12, 0]}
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
                  scale={product.formFactor === 'soundbar' ? 0.48 : 0.58}
                  position={[0, 0.65, 0]}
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
                  highlight={isHovered ? 1 : isActive ? 0.8 : -0.35}
                />
              )}
            </group>

            {/* Museum Plaque Nameplate on Pedestal Front Apron (active plinth only to eliminate rear glyph bleed) */}
            {(isActive || isHovered) && matches && (
              <group position={[0, 0.65, 0]} rotation={[0, rotY, 0]}>
                <mesh position={[0, 0, 0.99]}>
                  <boxGeometry args={[1.04, 0.34, 0.02]} />
                  <meshStandardMaterial color="#0b0e14" metalness={0.75} roughness={0.35} />
                </mesh>
                <WorldText
                  position={[0, 0, 1.015]}
                  fontSize={0.11}
                  color={PALETTE.bone}
                  opacity={1}
                >
                  {`${product.name.toUpperCase()}\n$${product.price}`}
                </WorldText>
              </group>
            )}

            {showShaft && (
              <LightShaft
                position={[0, 4.4, 0]}
                scale={[0.8, 0.9, 0.8]}
                color={finishCfg.ringColor}
                intensity={isFocused || isHovered ? 0.22 : 0.12}
              />
            )}
          </group>
        );
      })}
    </group>
  );
};
