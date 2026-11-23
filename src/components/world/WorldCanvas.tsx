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

const AtmosphericHorizon: React.FC<{ quality: QualityTier }> = ({ quality }) => {
  const { skyMat, groundMat } = useMemo(() => {
    const ink = new THREE.Color(PALETTE.ink);
    const sMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uHorizon: { value: ink },
        uTwilight: { value: new THREE.Color('#111829') },
        uZenith: { value: new THREE.Color('#04060a') },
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
          float band = smoothstep(-0.04, 0.14, h) * (1.0 - smoothstep(0.14, 0.52, h));
          vec3 col = mix(uHorizon, uZenith, smoothstep(0.0, 0.65, max(h, 0.0)));
          col = mix(col, uTwilight, band * 0.72);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const gMat = new THREE.ShaderMaterial({
      fog: false,
      uniforms: {
        uCore: { value: new THREE.Color('#07090e') },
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
      <mesh position={[0, -0.07, -36]} rotation={[-Math.PI / 2, 0, 0]} material={groundMat}>
        <planeGeometry args={[280, 240]} />
      </mesh>
    </group>
  );
};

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

        {/* Local Procedural IBL Environment (suspended independently so geometry renders frame 1) */}
        <Suspense fallback={null}>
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
        </Suspense>

        {/* Smooth Twilight Sky Dome + Seamless Radial Obsidian Horizon Floor */}
        <AtmosphericHorizon quality={quality} />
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
      </Canvas>
    </div>
  );
};
