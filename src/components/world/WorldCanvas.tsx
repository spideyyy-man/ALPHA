import React, { useState, Suspense, useEffect, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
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
import { StationId, StudioViewPreset } from '../../world/journey';
import { CameraDirector } from './CameraDirector';
import { StationLightRig } from './StationLightRig';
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
  activeStation: StationId;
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

const DragMomentumDriver: React.FC<{
  dragRotationRef: React.MutableRefObject<{ x: number; y: number }>;
  dragVelocityRef: React.MutableRefObject<{ x: number; y: number }>;
  isDraggingRef: React.MutableRefObject<boolean>;
}> = ({ dragRotationRef, dragVelocityRef, isDraggingRef }) => {
  useFrame((_, rawDelta) => {
    if (isDraggingRef.current || world.reduced) return;
    const vel = dragVelocityRef.current;
    if (Math.abs(vel.x) < 0.00005 && Math.abs(vel.y) < 0.00005) {
      vel.x = 0;
      vel.y = 0;
      return;
    }
    const dt = Math.min(rawDelta, 0.05);
    const step = dt * 60;
    dragRotationRef.current.y += vel.y * step;
    dragRotationRef.current.x = Math.max(
      -0.48,
      Math.min(0.48, dragRotationRef.current.x + vel.x * step)
    );
    // Machined ceramic-bearing exponential coast decay
    const decay = Math.exp(-5.5 * dt);
    vel.x *= decay;
    vel.y *= decay;
  });
  return null;
};

export const WorldCanvas: React.FC<WorldCanvasProps> = ({
  activeStation,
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
  const dragVelocityRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);

  useEffect(() => {
    world.quality = quality;
    document.documentElement.dataset.quality = quality;
  }, [quality]);

  const dpr = QUALITY_PRESETS[quality].dpr;
  const canDragModel = isFocusActive || world.station === 'atelier';

  const [visited, setVisited] = useState<Record<StationId, boolean>>({
    silence: true,
    monolith: true,
    worlds: false,
    exhibition: false,
    atelier: false,
  });

  useEffect(() => {
    setVisited((prev) =>
      prev[activeStation] ? prev : { ...prev, [activeStation]: true }
    );
  }, [activeStation]);

  // Also ensure Exhibition stays mounted if product focus is active
  useEffect(() => {
    if (isFocusActive) {
      setVisited((prev) =>
        prev.exhibition ? prev : { ...prev, exhibition: true }
      );
    }
  }, [isFocusActive]);

  const activePointerIdRef = useRef<number | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canDragModel || activePointerIdRef.current !== null) return;
    activePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    dragVelocityRef.current.x = 0;
    dragVelocityRef.current.y = 0;
    setIsDragging(true);
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || activePointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    const vy = dx * 0.011;
    const vx = dy * 0.006;
    dragRotationRef.current.y += vy;
    dragRotationRef.current.x = Math.max(
      -0.48,
      Math.min(0.48, dragRotationRef.current.x + vx)
    );
    // Blend into smoothed angular velocity for weighted release coast
    dragVelocityRef.current.y = dragVelocityRef.current.y * 0.45 + vy * 0.55;
    dragVelocityRef.current.x = dragVelocityRef.current.x * 0.45 + vx * 0.55;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    isDraggingRef.current = false;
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
          toneMappingExposure: 1.0,
        }}
      >
        <color attach="background" args={[PALETTE.ink]} />
        <fog attach="fog" args={[PALETTE.ink, 28, 112]} />

        <PerformanceMonitor
          flipflops={3}
          onDecline={() => setQuality((prev) => stepQualityDown(prev))}
          onIncline={() => setQuality((prev) => stepQualityUp(prev, maxTier))}
        />

        <CameraDirector />
        <DragMomentumDriver
          dragRotationRef={dragRotationRef}
          dragVelocityRef={dragVelocityRef}
          isDraggingRef={isDraggingRef}
        />
        <AudioDriver />
        {isDebug && <DebugStats />}

        {/* Natural Architectural Chiaroscuro Studio Illumination */}
        <hemisphereLight args={[PALETTE.bone, PALETTE.ink2, 0.34]} />
        <ambientLight intensity={0.11} color="#7c96c9" />
        <directionalLight
          position={[8, 13, 9]}
          intensity={1.48}
          color={PALETTE.bone}
        />
        <directionalLight
          position={[-10, 7, -6]}
          intensity={1.05}
          color={PALETTE.cobalt}
        />

        {/* Constant-count global architectural light rig (zero mid-scroll shader recompiles) */}
        <StationLightRig />

        {/* CC0 Poly Haven 1K Studio HDRI IBL (independent Suspense so WebGL renders frame 1) */}
        <Suspense fallback={null}>
          <Environment
            files="/hdri/studio_small_09_1k.hdr"
            environmentIntensity={0.46}
          />
        </Suspense>

        {/* Seamless Atmospheric Sky & Radial Obsidian Ground */}
        <AtmosphericHorizon quality={quality} />
        <AcousticDust quality={quality} />

        {/* Act 01 & 02: Silence & Flagship Showroom (stay cached once visited, culled via internal visibility) */}
        <SilenceTunnel quality={quality} />
        <Suspense fallback={null}>
          <MonolithHall
            quality={quality}
            soundEnabled={soundEnabled}
            frequency={frequency}
          />
        </Suspense>

        {/* Act 03: Lazy-mount Persona Worlds on first visit, keep cached for smooth reverse scroll */}
        {visited.worlds && (
          <Suspense fallback={null}>
            <PersonaWorlds />
          </Suspense>
        )}

        {/* Act 04: Lazy-mount Sound Plaza on first visit or product focus, keep cached */}
        {(visited.exhibition || isFocusActive) && (
          <Suspense fallback={null}>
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
          </Suspense>
        )}

        {/* Act 05: Lazy-mount Bespoke Studio on first visit, keep cached */}
        {visited.atelier && (
          <Suspense fallback={null}>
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
          </Suspense>
        )}
      </Canvas>
    </div>
  );
};
