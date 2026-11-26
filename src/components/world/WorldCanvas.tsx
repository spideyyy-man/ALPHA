import React, { useState, Suspense, useEffect, useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  PerformanceMonitor,
  Environment,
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
          // LYGIA-inspired screen-space IGN dithering eliminates dark-mode 8-bit gradient banding
          float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
          col += dither / 255.0;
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

  const activePointerIdRef = useRef<number | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canDragModel || activePointerIdRef.current !== null) return;
    activePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || activePointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    dragRotationRef.current.y += dx * 0.011;
    dragRotationRef.current.x = Math.max(
      -0.48,
      Math.min(0.48, dragRotationRef.current.x + dy * 0.006)
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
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
          toneMappingExposure: 1.06,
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

        {/* CC0 Poly Haven 1K Studio HDRI IBL (independent Suspense so WebGL renders frame 1) */}
        <Suspense fallback={null}>
          <Environment
            files="/hdri/studio_small_09_1k.hdr"
            environmentIntensity={0.56}
          />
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
