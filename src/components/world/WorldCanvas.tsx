import React, { useState, Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  PerformanceMonitor,
  Environment,
  Lightformer,
} from '@react-three/drei';
import * as THREE from 'three';
import { PALETTE } from '../../world/palette';
import { world } from '../../world/state';
import {
  QUALITY_PRESETS,
  QualityTier,
  stepQualityDown,
  stepQualityUp,
} from '../../world/quality';
import { CameraDirector } from './CameraDirector';
import { AcousticDust } from './AcousticDust';
import { AudioDriver } from './AudioDriver';
import { DebugStats } from './DebugStats';
import { SilenceTunnel } from './stations/SilenceTunnel';
import { MonolithHall } from './stations/MonolithHall';
import { ResonanceRings } from './stations/ResonanceRings';
import { WaveField } from './stations/WaveField';
import { PersonaWorlds } from './stations/PersonaWorlds';
import { Exhibition } from './stations/Exhibition';
import { Atelier } from './stations/Atelier';
import {
  MaterialFinish,
  AcousticGrilleMaterial,
  SpeakerFormFactor,
  HardwareSubsystem,
  ProductCategory,
} from '../../types';

interface WorldCanvasProps {
  finish: MaterialFinish;
  grilleMaterial: AcousticGrilleMaterial;
  formFactor: SpeakerFormFactor;
  activeSubsystem: HardwareSubsystem;
  onSelectSubsystem: (sub: HardwareSubsystem) => void;
  activeCategory: ProductCategory;
  currentExhibit: number;
  focusedIndex: number;
  focusFinish: MaterialFinish;
  onFocusProduct: (index: number) => void;
  onSelectFinish: (finish: MaterialFinish) => void;
  isFocusActive: boolean;
  soundEnabled: boolean;
  frequency: number;
  isDebug: boolean;
  paused?: boolean;
}

export const WorldCanvas: React.FC<WorldCanvasProps> = ({
  finish,
  grilleMaterial,
  formFactor,
  activeSubsystem,
  onSelectSubsystem,
  activeCategory,
  currentExhibit,
  focusedIndex,
  focusFinish,
  onFocusProduct,
  onSelectFinish,
  isFocusActive,
  soundEnabled,
  frequency,
  isDebug,
  paused = false,
}) => {
  const [maxTier] = useState<QualityTier>(() =>
    typeof window !== 'undefined' ? world.quality : 'high'
  );
  const [quality, setQuality] = useState<QualityTier>(world.quality);
  const [isDragging, setIsDragging] = useState(false);

  const dragRotationRef = useRef({ x: 0, y: 0 });
  const lastPointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    world.quality = quality;
    document.documentElement.dataset.quality = quality;
  }, [quality]);

  const dpr = QUALITY_PRESETS[quality].dpr;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isFocusActive && world.station !== 'atelier') return;
    setIsDragging(true);
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    dragRotationRef.current.y += dx * 0.01;
    dragRotationRef.current.x = Math.max(
      -0.5,
      Math.min(0.5, dragRotationRef.current.x + dy * 0.006)
    );
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  return (
    <div
      className={`fixed inset-0 z-10 select-none ${
        isFocusActive || world.station === 'atelier'
          ? isDragging
            ? 'cursor-grabbing'
            : 'cursor-grab'
          : ''
      }`}
      style={{ touchAction: isFocusActive ? 'none' : 'pan-y' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <Canvas
        frameloop={paused ? 'demand' : 'always'}
        camera={{ fov: 38, near: 0.1, far: 220, position: [0, 1.7, 44] }}
        dpr={dpr}
        gl={{
          antialias: maxTier !== 'low',
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.16,
        }}
      >
        <color attach="background" args={[PALETTE.ink]} />
        <fog attach="fog" args={[PALETTE.ink, 36, 125]} />

        <PerformanceMonitor
          onDecline={() => setQuality((prev) => stepQualityDown(prev))}
          onIncline={() => setQuality((prev) => stepQualityUp(prev, maxTier))}
        />

        <CameraDirector />
        <AudioDriver />
        {isDebug && <DebugStats />}

        {/* Atmospheric Studio Lighting */}
        <hemisphereLight args={[PALETTE.bone, PALETTE.ink2, 0.45]} />
        <ambientLight intensity={0.2} color={PALETTE.cobalt} />
        <directionalLight
          position={[8, 12, 8]}
          intensity={1.75}
          color={PALETTE.sodium}
        />
        <directionalLight
          position={[-10, 7, -6]}
          intensity={1.4}
          color={PALETTE.cobalt}
        />

        {/* Local Procedural IBL Environment (never remote preset) */}
        <Environment resolution={maxTier === 'low' ? 96 : 256} frames={1}>
          <Lightformer
            intensity={2.8}
            rotation-x={Math.PI / 2}
            position={[0, 8, 0]}
            scale={[14, 8, 1]}
            color={PALETTE.bone}
          />
          <Lightformer
            intensity={1.6}
            position={[0, 3, 9]}
            scale={[10, 4, 1]}
            color={PALETTE.bone}
          />
          <Lightformer
            intensity={2.1}
            rotation-y={-Math.PI / 2}
            position={[8, 2, 0]}
            scale={[12, 4, 1]}
            color={PALETTE.sodium}
          />
          <Lightformer
            intensity={1.9}
            rotation-y={Math.PI / 2}
            position={[-8, 2, 0]}
            scale={[12, 4, 1]}
            color={PALETTE.cobalt}
          />
        </Environment>

        <Suspense fallback={null}>
          {/* Seamless Deep Obsidian Sub-Floor Skirt preventing sharp ground cutoff on aerial zoom */}
          <mesh position={[0, -0.06, -54]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[240, 160]} />
            <meshStandardMaterial color={PALETTE.ink} roughness={0.9} metalness={0.1} />
          </mesh>
          {/* Architectural Hall Horizon Rails bridging Entry Threshold to Soundstage (z=+16..-18) */}
          {[-3.4, 3.4].map((xRail, idx) => (
            <mesh key={`spine-rail-${idx}`} position={[xRail, 0.012, -1]}>
              <boxGeometry args={[0.02, 0.012, 34]} />
              <meshStandardMaterial
                color={idx === 0 ? PALETTE.cobalt : PALETTE.sodium}
                emissive={idx === 0 ? PALETTE.cobalt : PALETTE.sodium}
                emissiveIntensity={0.5}
                toneMapped={false}
              />
            </mesh>
          ))}
          <AcousticDust quality={quality} />
          <SilenceTunnel quality={quality} />
          <MonolithHall
            quality={quality}
            activeSubsystem={activeSubsystem}
            onSelectSubsystem={onSelectSubsystem}
            soundEnabled={soundEnabled}
            frequency={frequency}
          />
          <ResonanceRings />
          <WaveField quality={quality} />
          <PersonaWorlds />
          <Exhibition
            activeCategory={activeCategory}
            currentExhibit={currentExhibit}
            focusedIndex={focusedIndex}
            focusFinish={focusFinish}
            onFocusProduct={onFocusProduct}
            dragRotationRef={dragRotationRef}
          />
          <Atelier
            quality={quality}
            formFactor={formFactor}
            finish={finish}
            grilleMaterial={grilleMaterial}
            soundEnabled={soundEnabled}
            onSelectFinish={onSelectFinish}
            dragRotationRef={dragRotationRef}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};
