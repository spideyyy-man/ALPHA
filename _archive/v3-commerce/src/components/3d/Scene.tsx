import React, { useState, Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  PerformanceMonitor,
  Float,
  ContactShadows,
  Environment,
  Lightformer,
  Html,
} from '@react-three/drei';
import { TransducerModel } from './TransducerModel';
import { WavefieldShader } from './WavefieldShader';
import { AcousticParticles } from './AcousticParticles';
import { CameraRig } from './CameraRig';
import { Fallback2D } from './Fallback2D';
import {
  MaterialFinish,
  AcousticGrilleMaterial,
  SpeakerFormFactor,
  HardwareSubsystem,
  StoryState,
} from '../../types';
import { FINISH_CONFIGS } from '../../data/productData';

interface SceneProps {
  finish: MaterialFinish;
  grilleMaterial: AcousticGrilleMaterial;
  formFactor: SpeakerFormFactor;
  storyRef: React.MutableRefObject<StoryState>;
  manualExplosion: number | null;
  activeSubsystem: HardwareSubsystem;
  onSelectSubsystem: (sub: HardwareSubsystem) => void;
  frequency: number;
  soundEnabled: boolean;
  isReducedMotion: boolean;
  forceFallback?: boolean;
}

export const Scene: React.FC<SceneProps> = ({
  finish = 'carbon',
  grilleMaterial = 'anodized',
  formFactor = 'monolith',
  storyRef,
  manualExplosion,
  activeSubsystem,
  onSelectSubsystem,
  frequency = 2.4,
  soundEnabled = false,
  isReducedMotion = false,
  forceFallback = false,
}) => {
  const [dpr, setDpr] = useState(1);
  const [hasWebGLError, setHasWebGLError] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const dragRotationRef = useRef({ x: 0, y: 0 });
  const lastPointerRef = useRef({ x: 0, y: eClientYFallback() });

  function eClientYFallback() {
    return 0;
  }

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setHasWebGLError(true);
      }
    } catch {
      setHasWebGLError(true);
    }
  }, []);

  const finishCfg =
    FINISH_CONFIGS.find((f) => f.id === finish) ?? FINISH_CONFIGS[0];

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    dragRotationRef.current.y += dx * 0.008;
    dragRotationRef.current.x = Math.max(
      -0.65,
      Math.min(0.65, dragRotationRef.current.x + dy * 0.006)
    );
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  if (forceFallback || hasWebGLError) {
    return (
      <Fallback2D
        finish={finish}
        explosionProgress={
          manualExplosion !== null
            ? manualExplosion
            : storyRef.current.explosionProgress
        }
      />
    );
  }

  return (
    <div
      className={`relative h-full w-full select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <Canvas
        camera={{ position: [0, 0.35, 5.2], fov: 40 }}
        dpr={dpr}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <fog attach="fog" args={['#0d0c0b', 7, 19]} />

        <PerformanceMonitor
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(1.5)}
        />

        <CameraRig storyRef={storyRef} isReducedMotion={isReducedMotion} />

        {/* Warm Industrial Studio Lighting */}
        <ambientLight intensity={0.36} />
        <spotLight
          position={[5, 8, 5]}
          angle={0.42}
          penumbra={0.85}
          intensity={3.6}
          color="#fff7ed"
        />
        <directionalLight
          position={[-6, 2, -4]}
          intensity={1.5}
          color={finishCfg.ringColor}
        />
        <pointLight
          position={[0, -2.1, 2.6]}
          intensity={1.6}
          color={finishCfg.ringColor}
        />
        <pointLight position={[2.8, 3.5, -3]} intensity={1.25} color="#d4a359" />

        <Environment resolution={128}>
          <Lightformer
            intensity={2.4}
            rotation-x={Math.PI / 2}
            position={[0, 5, -2]}
            scale={[10, 5, 1]}
            color="#fff7ed"
          />
          <Lightformer
            intensity={1.8}
            rotation-y={Math.PI / 2}
            position={[-5, 1, -1]}
            scale={[10, 2, 1]}
            color={finishCfg.ringColor}
          />
          <Lightformer
            intensity={1.6}
            rotation-y={-Math.PI / 2}
            position={[5, 2, 1]}
            scale={[10, 3, 1]}
            color="#d4a359"
          />
          <Lightformer
            intensity={1.0}
            position={[0, -3, 3]}
            scale={[8, 2, 1]}
            color="#ff8a4c"
          />
        </Environment>

        <Suspense
          fallback={
            <Html center>
              <div className="flex flex-col items-center gap-2 text-xs font-mono text-white/60">
                <div className="w-5 h-5 border-2 border-[#ff4d1c] border-t-transparent rounded-full animate-spin" />
                <span>INITIALIZING ALPHA ACOUSTIC STAGE</span>
              </div>
            </Html>
          }
        >
          <AcousticParticles
            color={finishCfg.ringColor}
            soundEnabled={soundEnabled}
            isReducedMotion={isReducedMotion}
            storyRef={storyRef}
          />

          <Float
            speed={isReducedMotion ? 0 : 1.3}
            rotationIntensity={isReducedMotion ? 0 : 0.14}
            floatIntensity={isReducedMotion ? 0 : 0.28}
          >
            <TransducerModel
              finish={finish}
              grilleMaterial={grilleMaterial}
              formFactor={formFactor}
              storyRef={storyRef}
              manualExplosion={manualExplosion}
              activeSubsystem={activeSubsystem}
              onSelectSubsystem={onSelectSubsystem}
              frequency={frequency}
              soundEnabled={soundEnabled}
              isReducedMotion={isReducedMotion}
              dragRotationRef={dragRotationRef}
            />
          </Float>

          <WavefieldShader
            frequency={frequency}
            colorA={finishCfg.ringColor}
            colorB="#d4a359"
            storyRef={storyRef}
            forceVisible={soundEnabled}
          />

          <ContactShadows
            position={[0, -2.05, 0]}
            opacity={0.75}
            scale={10}
            blur={2.2}
            far={4.5}
            color="#040303"
          />
        </Suspense>
      </Canvas>
    </div>
  );
};
