import React, { useRef, useState, useEffect } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {
  AcousticGrilleMaterial,
  MaterialFinish,
  SpeakerFormFactor,
} from '../../../types';
import { FINISH_CONFIGS } from '../../../data/productData';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { QualityTier } from '../../../world/quality';
import { TransducerModel } from '../../3d/TransducerModel';
import { setWorldCursor } from '../../ui/Cursor';

interface AtelierProps {
  quality: QualityTier;
  formFactor: SpeakerFormFactor;
  finish: MaterialFinish;
  grilleMaterial: AcousticGrilleMaterial;
  soundEnabled: boolean;
  onSelectFinish: (finish: MaterialFinish) => void;
  dragRotationRef: React.MutableRefObject<{ x: number; y: number }>;
}

let rectLightsInited = false;

export const Atelier: React.FC<AtelierProps> = ({
  quality,
  formFactor,
  finish,
  grilleMaterial,
  soundEnabled,
  onSelectFinish,
  dragRotationRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredSlab, setHoveredSlab] = useState<MaterialFinish | null>(null);

  useEffect(() => {
    if (!rectLightsInited) {
      RectAreaLightUniformsLib.init();
      rectLightsInited = true;
    }
  }, []);

  useFrame(() => {
    const isVisible = world.progress >= 0.87;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
  });

  const activeFinishCfg =
    FINISH_CONFIGS.find((f) => f.id === finish) ?? FINISH_CONFIGS[0];

  const handleSlabClick =
    (id: MaterialFinish) => (e: ThreeEvent<MouseEvent>) => {
      if (world.station !== 'atelier') return;
      e.stopPropagation();
      onSelectFinish(id);
    };

  const handleSlabOver =
    (id: MaterialFinish) => (e: ThreeEvent<PointerEvent>) => {
      if (world.station !== 'atelier') return;
      e.stopPropagation();
      setHoveredSlab(id);
      setWorldCursor('APPLY');
    };

  const handleSlabOut = () => {
    setHoveredSlab(null);
    setWorldCursor(null);
  };

  return (
    <group ref={groupRef} position={[0, 0, -72]}>
      {/* Studio Turntable Disc + Outer Architectural Ring */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[7, 64]} />
        <meshStandardMaterial
          color={PALETTE.ink2}
          metalness={0.55}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.5, 0.015, 12, 64]} />
        <meshStandardMaterial
          color={PALETTE.cobalt}
          emissive={PALETTE.cobalt}
          emissiveIntensity={0.9}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        position={[-1.5, 2.4, 5.2]}
        intensity={18}
        distance={18}
        color={PALETTE.bone}
      />

      {/* Turntable Ring */}
      <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.1, 0.025, 16, 64]} />
        <meshStandardMaterial
          color={activeFinishCfg.ringColor}
          emissive={activeFinishCfg.ringColor}
          emissiveIntensity={1.8}
          toneMapped={false}
        />
      </mesh>

      {/* Infinity Cove Half-Cylinder */}
      <mesh position={[0, 3, 0]} rotation={[0, Math.PI / 2, 0]}>
        <cylinderGeometry args={[8, 8, 6, 48, 1, true, 0, Math.PI]} />
        <meshStandardMaterial
          color={PALETTE.ink2}
          roughness={0.85}
          metalness={0.15}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Dual Softbox Lights (RectAreaLight on hardware GPU, PointLight on low tier) */}
      {quality !== 'low' ? (
        <>
          <rectAreaLight
            width={4.5}
            height={3.2}
            intensity={4.5}
            color={activeFinishCfg.ringColor}
            position={[-3.8, 3.2, 3.5]}
            rotation={[0, 0.7, 0]}
          />
          <rectAreaLight
            width={4.5}
            height={3.2}
            intensity={3.6}
            color={PALETTE.bone}
            position={[3.8, 3.4, 3.5]}
            rotation={[0, -0.7, 0]}
          />
        </>
      ) : (
        <>
          <pointLight
            position={[-3.8, 3.2, 3.5]}
            intensity={18}
            distance={18}
            color={activeFinishCfg.ringColor}
          />
          <pointLight
            position={[3.8, 3.4, 3.5]}
            intensity={15}
            distance={18}
            color={PALETTE.bone}
          />
        </>
      )}

      {/* Configured Hero Turntable Speaker */}
      <TransducerModel
        productId={
          formFactor === 'portable'
            ? 'alpha-nomad-pro'
            : formFactor === 'party'
            ? 'alpha-titan-800'
            : formFactor === 'soundbar'
            ? 'alpha-arc-atmos'
            : 'alpha-monolith-01'
        }
        finish={finish}
        grilleMaterial={grilleMaterial}
        formFactor={formFactor}
        scale={formFactor === 'soundbar' ? 0.96 : 1.15}
        position={[0, 1.48, 0]}
        autoSpin={world.station === 'atelier'}
        dragRotationRef={dragRotationRef}
        soundEnabled={soundEnabled}
        isReducedMotion={world.reduced}
      />

      {/* Five Tall Material Finish Slabs in an Arc Behind */}
      {FINISH_CONFIGS.map((f, idx) => {
        const angle = -0.68 + idx * 0.34;
        const r = 4.6;
        const x = Math.sin(angle) * r;
        const z = -Math.cos(angle) * r;
        const isSelected = f.id === finish;
        const isHovered = hoveredSlab === f.id;

        return (
          <group
            key={f.id}
            position={[x, 2.0, z]}
            rotation={[0, -angle, 0]}
            onClick={handleSlabClick(f.id)}
            onPointerOver={handleSlabOver(f.id)}
            onPointerOut={handleSlabOut}
          >
            <mesh>
              <boxGeometry args={[0.8, 4.0, 0.3]} />
              <meshStandardMaterial
                color={f.chassisColor}
                metalness={f.metalness}
                roughness={f.roughness}
                emissive={f.ringColor}
                emissiveIntensity={isSelected ? 0.32 : isHovered ? 0.16 : 0}
              />
            </mesh>
            {/* Accent edge bar */}
            <mesh position={[0, -1.75, 0.16]}>
              <boxGeometry args={[0.64, 0.06, 0.04]} />
              <meshStandardMaterial
                color={f.ringColor}
                emissive={f.ringColor}
                emissiveIntensity={isSelected ? 2.4 : 0.8}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
