import React, { useState, Suspense, useEffect, useRef, useMemo } from 'react';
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
import { StudioViewPreset } from '../../world/journey';
import { CameraDirector } from './CameraDirector';
import { AcousticDust } from './AcousticDust';
import { AudioDriver } from './AudioDriver';
import { DebugStats } from './DebugStats';
import { SilenceTunnel } from './stations/SilenceTunnel';
import { MonolithHall } from './stations/MonolithHall';
import { PersonaWorlds } from './stations/PersonaWorlds';
import { Exhibition } from './stations/Exhibition';
import { Atelier } from './stations/Atelier';
import {
  MaterialFinish,
  AcousticGrilleMaterial,
  SpeakerFormFactor,
  ProductCategory,
} from '../../types';

interface WorldCanvasProps {
  finish: MaterialFinish;
  grilleMaterial: AcousticGrilleMaterial;
  formFactor: SpeakerFormFactor;
  studioView: StudioViewPreset;
  activeCategory: ProductCategory;
  currentExhibit: number;
  focusedIndex: number;
  focusFinish: MaterialFinish;
  focusCutaway: boolean;
  onFocusProduct: (index: number) => void;
  onSelectExhibit: (index: number) => void;
  onSelectFinish: (finish: MaterialFinish) => void;
  isFocusActive: boolean;
  soundEnabled: boolean;
  frequency: number;
  isDebug: boolean;
  paused?: boolean;
  dragRotationRef: React.MutableRefObject<{ x: number; y: number }>;
}

const AtmosphericHorizon: React.FC<{ quality: QualityTier }> = ({ quality }) => {
  const { skyMat, groundMat } = useMemo(() => {
    const ink = new THREE.Color(PALETTE.ink);
    const sMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uHorizon: { value: new THREE.Color('#131926') },
        uTwilight: { value: new THREE.Color('#1c2740') },
        uZenith: { value: new THREE.Color('#05070c') },
      },
      vertexShader: /* glsl */ `
        varying vec3 vLocalPos;
        void main() {
          vLocalPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uHorizon;
        uniform vec3 uTwilight;
        uniform vec3 uZenith;
        varying vec3 vLocalPos;
        void main() {
          float h = normalize(vLocalPos).y;
          float band = smoothstep(-0.04, 0.16, h) * (1.0 - smoothstep(0.16, 0.56, h));
          vec3 col = mix(uHorizon, uZenith, smoothstep(0.0, 0.68, max(h, 0.0)));
          col = mix(col, uTwilight, band * 0.78);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const gMat = new THREE.ShaderMaterial({
      fog: false,
      uniforms: {
        uCore: { value: new THREE.Color('#080b12') },
        uEdge: { value: ink },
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
        uniform vec3 uCore;
        uniform vec3 uEdge;
        varying vec3 vW;
        void main() {
          float dist = length(vW.xz - vec2(4.0, -34.0));
          float fade = smoothstep(26.0, 118.0, dist);
          gl_FragColor = vec4(mix(uCore, uEdge, fade), 1.0);
        }
      `,
    });

    return { skyMat: sMat, groundMat: gMat };
  }, []);

  useEffect(() => {
    return () => {
      skyMat.dispose();
      groundMat.dispose();
    };
  }, [skyMat, groundMat]);

  return (
    <group>
      {quality !== 'low' && (
        <mesh position={[0, 0, -32]} material={skyMat}>
          <sphereGeometry args={[175, 24, 14]} />
        </mesh>
      )}
      <mesh
        position={[0, -0.07, -36]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={groundMat}
      >
        <planeGeometry args={[280, 240]} />
      </mesh>
    </group>
  );
};

export const WorldCanvas: React.FC<WorldCanvasProps> = ({
  finish,
  grilleMaterial,
  formFactor,
  studioView,
  activeCategory,
  currentExhibit,
  focusedIndex,
  focusFinish,
  focusCutaway,
  onFocusProduct,
  onSelectExhibit,
  onSelectFinish,
  isFocusActive,
  soundEnabled,
  frequency,
  isDebug,
  paused = false,
  dragRotationRef,
}) => {
  const [maxTier] = useState<QualityTier>(() =>
    typeof window !== 'undefined' ? world.quality : 'high'
  );
  const [quality, setQuality] = useState<QualityTier>(world.quality);
  const [isDragging, setIsDragging] = useState(false);

  const lastPointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    world.quality = quality;
    document.documentElement.dataset.quality = quality;
  }, [quality]);

  const dpr = QUALITY_PRESETS[quality].dpr;
  const canDragModel = isFocusActive || world.station === 'atelier';

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canDragModel) return;
    setIsDragging(true);
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    dragRotationRef.current.y += dx * 0.011;
    dragRotationRef.current.x = Math.max(
      -0.48,
      Math.min(0.48, dragRotationRef.current.x + dy * 0.006)
    );
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  return (
    <div
      className={`fixed inset-0 z-10 select-none ${
        canDragModel ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
      }`}
      style={{ touchAction: isFocusActive ? 'none' : 'pan-y' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <Canvas
        frameloop={paused ? 'demand' : 'always'}
        camera={{ fov: 34, near: 0.1, far: 220, position: [0, 2.38, 16.4] }}
        dpr={dpr}
        gl={{
          antialias: maxTier !== 'low',
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
        }}
      >
        <color attach="background" args={[PALETTE.ink]} />
        <fog attach="fog" args={[PALETTE.ink, 30, 115]} />

        <PerformanceMonitor
          onDecline={() => setQuality((prev) => stepQualityDown(prev))}
          onIncline={() => setQuality((prev) => stepQualityUp(prev, maxTier))}
        />

        <CameraDirector />
        <AudioDriver />
        {isDebug && <DebugStats />}

        {/* Balanced Studio Base Illumination */}
        <hemisphereLight args={[PALETTE.bone, PALETTE.ink2, 0.56]} />
        <ambientLight intensity={0.22} color="#8ba6d9" />
        <directionalLight
          position={[8, 13, 9]}
          intensity={1.9}
          color={PALETTE.bone}
        />
        <directionalLight
          position={[-10, 7, -6]}
          intensity={1.35}
          color={PALETTE.cobalt}
        />

        {/* Procedural Studio IBL Environment (independent Suspense so WebGL renders frame 1) */}
        <Suspense fallback={null}>
          <Environment resolution={maxTier === 'low' ? 96 : 256} frames={1}>
            <Lightformer
              intensity={3.2}
              rotation-x={Math.PI / 2}
              position={[0, 8, 2]}
              scale={[16, 8, 1]}
              color={PALETTE.bone}
            />
            <Lightformer
              intensity={2.0}
              position={[0, 3.5, 9]}
              scale={[12, 4, 1]}
              color="#fff6ea"
            />
            <Lightformer
              intensity={2.4}
              rotation-y={-Math.PI / 2}
              position={[8, 2.5, 0]}
              scale={[12, 4.5, 1]}
              color={PALETTE.sodium}
            />
            <Lightformer
              intensity={2.2}
              rotation-y={Math.PI / 2}
              position={[-8, 2.5, 0]}
              scale={[12, 4.5, 1]}
              color={PALETTE.cobalt}
            />
            <Lightformer
              intensity={1.4}
              position={[0, 4, -9]}
              scale={[10, 3, 1]}
              color="#c8d8f8"
            />
          </Environment>
        </Suspense>

        {/* Seamless Atmospheric Sky & Radial Obsidian Ground */}
        <AtmosphericHorizon quality={quality} />
        <AcousticDust quality={quality} />

        {/* Act 01 & 02: Luminous Architectural Sanctuary & Flagship Monolith Hall */}
        <SilenceTunnel quality={quality} />
        <MonolithHall
          quality={quality}
          soundEnabled={soundEnabled}
          frequency={frequency}
        />

        {/* Act 03: Four Physically Grounded Human Habitats */}
        <PersonaWorlds />

        {/* Act 04: Dynamic Sound Plaza Product Exhibition Carousel */}
        <Exhibition
          activeCategory={activeCategory}
          currentExhibit={currentExhibit}
          focusedIndex={focusedIndex}
          focusFinish={focusFinish}
          focusCutaway={focusCutaway}
          onFocusProduct={onFocusProduct}
          onSelectExhibit={onSelectExhibit}
          dragRotationRef={dragRotationRef}
        />

        {/* Act 05: Signature Bespoke Product-Design Studio */}
        <Atelier
          quality={quality}
          formFactor={formFactor}
          finish={finish}
          grilleMaterial={grilleMaterial}
          studioView={studioView}
          soundEnabled={soundEnabled}
          onSelectFinish={onSelectFinish}
          dragRotationRef={dragRotationRef}
        />
      </Canvas>
    </div>
  );
};
