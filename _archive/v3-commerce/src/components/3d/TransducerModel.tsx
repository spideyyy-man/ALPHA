import React, { useRef, useMemo } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {
  MaterialFinish,
  AcousticGrilleMaterial,
  SpeakerFormFactor,
  HardwareSubsystem,
  StoryState,
} from '../../types';
import { FINISH_CONFIGS, GRILLE_MATERIALS } from '../../data/productData';

interface TransducerModelProps {
  finish: MaterialFinish;
  grilleMaterial: AcousticGrilleMaterial;
  formFactor: SpeakerFormFactor;
  storyRef: React.MutableRefObject<StoryState>;
  manualExplosion: number | null;
  activeSubsystem: HardwareSubsystem;
  onSelectSubsystem?: (sub: HardwareSubsystem) => void;
  frequency: number;
  soundEnabled: boolean;
  isReducedMotion: boolean;
  dragRotationRef: React.MutableRefObject<{ x: number; y: number }>;
}

export const TransducerModel: React.FC<TransducerModelProps> = ({
  finish = 'carbon',
  grilleMaterial = 'anodized',
  formFactor = 'monolith',
  storyRef,
  manualExplosion,
  activeSubsystem = 'all',
  onSelectSubsystem,
  frequency = 2.4,
  soundEnabled = false,
  isReducedMotion = false,
  dragRotationRef,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const enclosureRef = useRef<THREE.Group>(null);
  const waveguideRef = useRef<THREE.Group>(null);
  const driverRef = useRef<THREE.Group>(null);
  const wooferConeRef = useRef<THREE.Mesh>(null);
  const upperWooferRef = useRef<THREE.Mesh>(null);
  const radiatorLeftRef = useRef<THREE.Mesh>(null);
  const radiatorRightRef = useRef<THREE.Mesh>(null);
  const radiatorGroupRef = useRef<THREE.Group>(null);
  const coreGroupRef = useRef<THREE.Group>(null);

  const finishCfg = useMemo(
    () => FINISH_CONFIGS.find((f) => f.id === finish) ?? FINISH_CONFIGS[0],
    [finish]
  );

  const grilleCfg = useMemo(
    () =>
      GRILLE_MATERIALS.find((g) => g.id === grilleMaterial) ??
      GRILLE_MATERIALS[0],
    [grilleMaterial]
  );

  const effectiveRoughness = Math.max(
    0.08,
    Math.min(0.85, finishCfg.roughness + grilleCfg.roughnessOffset)
  );
  const effectiveMetalness = Math.max(
    0.3,
    Math.min(1.0, finishCfg.metalness + grilleCfg.metalnessOffset)
  );

  const ribOffsets = useMemo(
    () => Array.from({ length: 11 }, (_, i) => (i - 5) * 0.14),
    []
  );

  const getEmissiveBoost = (sub: HardwareSubsystem) =>
    activeSubsystem === sub ? 1.5 : 0.0;

  const isInternalInspect =
    activeSubsystem === 'driver' ||
    activeSubsystem === 'radiator' ||
    activeSubsystem === 'core';

  const handlePointerClick =
    (sub: HardwareSubsystem) => (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onSelectSubsystem?.(activeSubsystem === sub ? 'all' : sub);
    };

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const story = storyRef.current;

    const baseExplosion =
      manualExplosion !== null ? manualExplosion : story.explosionProgress;
    const targetExplosion = isInternalInspect
      ? Math.max(baseExplosion, 0.85)
      : baseExplosion;

    if (rootRef.current) {
      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        story.modelOffsetX,
        0.08
      );
      rootRef.current.scale.setScalar(
        THREE.MathUtils.lerp(rootRef.current.scale.x, story.modelScale, 0.08)
      );

      if (!isReducedMotion) {
        const pointerParallaxY = (state.pointer.x * Math.PI) / 14;
        const pointerParallaxX = (state.pointer.y * Math.PI) / 18;
        const targetRotY =
          story.modelRotationY + dragRotationRef.current.y + pointerParallaxY;
        const targetRotX = dragRotationRef.current.x + pointerParallaxX;

        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          targetRotY,
          0.07
        );
        rootRef.current.rotation.x = THREE.MathUtils.lerp(
          rootRef.current.rotation.x,
          targetRotX,
          0.07
        );
      }
    }

    // Exploded assembly separation along Z / X / Y axes
    if (enclosureRef.current) {
      enclosureRef.current.position.y = THREE.MathUtils.lerp(
        enclosureRef.current.position.y,
        targetExplosion * 0.55,
        0.1
      );
    }

    if (waveguideRef.current) {
      waveguideRef.current.position.z = THREE.MathUtils.lerp(
        waveguideRef.current.position.z,
        targetExplosion * 1.15,
        0.1
      );
    }

    if (driverRef.current) {
      driverRef.current.position.z = THREE.MathUtils.lerp(
        driverRef.current.position.z,
        targetExplosion * 0.48,
        0.1
      );
    }

    if (radiatorGroupRef.current) {
      radiatorGroupRef.current.scale.x = THREE.MathUtils.lerp(
        radiatorGroupRef.current.scale.x,
        1 + targetExplosion * 0.42,
        0.1
      );
    }

    if (coreGroupRef.current) {
      coreGroupRef.current.position.z = THREE.MathUtils.lerp(
        coreGroupRef.current.position.z,
        -targetExplosion * 0.95,
        0.1
      );
      coreGroupRef.current.position.y = THREE.MathUtils.lerp(
        coreGroupRef.current.position.y,
        -targetExplosion * 0.35,
        0.1
      );
    }

    // Sound-reactive woofer & passive radiator excursion
    if (!isReducedMotion) {
      const excursion = soundEnabled ? 0.08 : 0.025;
      const beat = 1 + Math.sin(t * (frequency * 5.2)) * excursion;
      if (wooferConeRef.current) {
        wooferConeRef.current.scale.set(beat, beat, beat);
      }
      if (upperWooferRef.current) {
        upperWooferRef.current.scale.set(beat, beat, beat);
      }
      if (radiatorLeftRef.current && radiatorRightRef.current) {
        const radShift = Math.sin(t * (frequency * 5.2)) * (soundEnabled ? 0.06 : 0.015);
        radiatorLeftRef.current.position.x = -0.92 - radShift;
        radiatorRightRef.current.position.x = 0.92 + radShift;
      }
    }
  });

  // Form-factor dimensional scaling
  const isPortable = formFactor === 'portable';
  const isParty = formFactor === 'party';
  const isSoundbar = formFactor === 'soundbar';

  const bodyArgs: [number, number, number] = isSoundbar
    ? [3.1, 0.58, 0.65]
    : isParty
    ? [1.55, 2.55, 1.1]
    : isPortable
    ? [1.85, 0.92, 0.88]
    : [1.65, 2.15, 0.95]; // monolith default

  return (
    <group ref={rootRef} dispose={null}>
      {/* ========================================================= */}
      {/* 1. UNIBODY CHAMFERED ACOUSTIC FRAME (enclosure)           */}
      {/* ========================================================= */}
      <group ref={enclosureRef} onClick={handlePointerClick('enclosure')}>
        {/* Outer Chamfered Metallic Shell */}
        <mesh scale={bodyArgs} castShadow receiveShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={finishCfg.chassisColor}
            metalness={effectiveMetalness}
            roughness={effectiveRoughness}
            emissive={finishCfg.ringColor}
            emissiveIntensity={getEmissiveBoost('enclosure') * 0.25}
          />
        </mesh>

        {/* Brushed Chamfer Bevel Frame Rim */}
        <mesh
          scale={[
            bodyArgs[0] + 0.04,
            bodyArgs[1] + 0.04,
            bodyArgs[2] - 0.14,
          ]}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={finish === 'carbon' ? '#524e48' : finishCfg.primaryColor}
            metalness={0.96}
            roughness={0.18}
          />
        </mesh>

        {/* Top Rugged Carry Handle / Strap Arch for Portable & Party */}
        <mesh
          visible={isPortable || isParty}
          position={[0, bodyArgs[1] / 2 + 0.14, 0]}
          rotation={[0, 0, Math.PI / 2]}
          scale={isPortable ? 1 : 0.85}
        >
          <torusGeometry args={[0.45, 0.045, 16, 48, Math.PI]} />
          <meshStandardMaterial
            color={finishCfg.ringColor}
            metalness={0.88}
            roughness={0.22}
          />
        </mesh>

        {/* Up-Firing Dolby Atmos Height Domes for Soundbar */}
        {[-1.05, 1.05].map((xPos, i) => (
          <mesh
            key={i}
            visible={isSoundbar}
            position={[xPos, bodyArgs[1] / 2 + 0.01, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.12, 0.19, 32]} />
            <meshStandardMaterial
              color={finishCfg.ringColor}
              emissive={finishCfg.ringColor}
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* ========================================================= */}
      {/* 2. SIGNAL HORIZON WAVEGUIDE & FRONT BAFFLE (waveguide)    */}
      {/* ========================================================= */}
      <group ref={waveguideRef} onClick={handlePointerClick('waveguide')}>
        {/* Front Acoustic Grille Faceplate */}
        <mesh
          position={[0, 0, bodyArgs[2] / 2 + 0.02]}
          scale={[bodyArgs[0] - 0.16, bodyArgs[1] - 0.16, 0.08]}
          castShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={finishCfg.coreColor}
            metalness={grilleMaterial === 'ballistic' ? 0.25 : 0.78}
            roughness={grilleMaterial === 'ballistic' ? 0.75 : 0.35}
            emissive={finishCfg.ringColor}
            emissiveIntensity={getEmissiveBoost('waveguide') * 0.35}
          />
        </mesh>

        {/* Optional Architectural Vertical Fluted Ribs */}
        {ribOffsets.map((xOff, i) => (
          <mesh
            key={i}
            visible={grilleMaterial === 'ribbed'}
            position={[xOff, 0, bodyArgs[2] / 2 + 0.065]}
            scale={[0.018, bodyArgs[1] - 0.26, 0.02]}
          >
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color={finishCfg.chassisColor}
              metalness={0.95}
              roughness={0.15}
            />
          </mesh>
        ))}

        {/* Signature Glowing Signal Vermilion Acoustic Horizon Slit */}
        <mesh
          position={[0, isParty ? 0.05 : 0.08, bodyArgs[2] / 2 + 0.068]}
          scale={[bodyArgs[0] * 0.68, 0.032, 0.02]}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={finishCfg.ringColor}
            emissive={finishCfg.ringColor}
            emissiveIntensity={
              (soundEnabled ? 3.8 : 2.6) + getEmissiveBoost('waveguide')
            }
            toneMapped={false}
          />
        </mesh>

        {/* Bottom CNC Rotary Volume Crown (inspired by campaign-hero.jpg) */}
        <mesh
          position={[0, -bodyArgs[1] / 2 + 0.12, bodyArgs[2] / 2 + 0.03]}
          rotation={[0, 0, 0]}
        >
          <cylinderGeometry args={[0.14, 0.14, 0.08, 32]} />
          <meshStandardMaterial
            color="#1c1a17"
            metalness={0.95}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* ========================================================= */}
      {/* 3. LONG-THROW NEODYMIUM WOOFER & COAXIAL DOME (driver)    */}
      {/* ========================================================= */}
      <group ref={driverRef} onClick={handlePointerClick('driver')}>
        {/* Primary Lower/Center Long-Throw Woofer */}
        <group
          position={[
            0,
            isParty ? -0.55 : isSoundbar ? 0 : -0.28,
            bodyArgs[2] / 2 - 0.08,
          ]}
        >
          <mesh
            ref={wooferConeRef}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[
              isSoundbar ? 0.42 : 1,
              1,
              isSoundbar ? 0.42 : 1,
            ]}
          >
            <coneGeometry args={[0.52, 0.26, 48, 1, true]} />
            <meshStandardMaterial
              color="#181615"
              metalness={0.75}
              roughness={0.28}
              side={THREE.DoubleSide}
              emissive={finishCfg.ringColor}
              emissiveIntensity={getEmissiveBoost('driver') * 0.5}
            />
          </mesh>
          {/* Surround Ring */}
          <mesh scale={isSoundbar ? 0.42 : 1}>
            <torusGeometry args={[0.53, 0.042, 20, 64]} />
            <meshStandardMaterial
              color={finishCfg.ringColor}
              emissive={finishCfg.ringColor}
              emissiveIntensity={
                isParty || soundEnabled ? 2.4 : 0.9 + getEmissiveBoost('driver')
              }
              toneMapped={false}
            />
          </mesh>
          {/* Titanium Phase Plug */}
          <mesh position={[0, 0, 0.06]} scale={isSoundbar ? 0.5 : 1}>
            <sphereGeometry args={[0.14, 24, 24]} />
            <meshStandardMaterial
              color="#e5e0d8"
              metalness={0.98}
              roughness={0.08}
            />
          </mesh>
        </group>

        {/* Secondary Upper Woofer / Coaxial Tweeter */}
        <group
          position={[
            isSoundbar ? -0.9 : 0,
            isParty ? 0.62 : isSoundbar ? 0 : 0.48,
            bodyArgs[2] / 2 - 0.08,
          ]}
        >
          <mesh
            ref={upperWooferRef}
            scale={isParty ? 1.4 : isSoundbar ? 0.58 : 1}
          >
            <torusGeometry args={[0.34, 0.036, 20, 64]} />
            <meshStandardMaterial
              color={finishCfg.ringColor}
              emissive={finishCfg.ringColor}
              emissiveIntensity={
                isParty || soundEnabled ? 2.6 : 1.2 + getEmissiveBoost('driver')
              }
              toneMapped={false}
            />
          </mesh>
          <mesh scale={isParty ? 1.28 : isSoundbar ? 0.57 : 1}>
            <sphereGeometry args={[0.14, 24, 24]} />
            <meshStandardMaterial
              color={finishCfg.coilColor}
              metalness={0.96}
              roughness={0.12}
            />
          </mesh>
        </group>

        {/* Soundbar Right-Channel Driver */}
        <group
          visible={isSoundbar}
          position={[0.9, 0, bodyArgs[2] / 2 - 0.08]}
        >
          <mesh>
            <torusGeometry args={[0.2, 0.036, 20, 48]} />
            <meshStandardMaterial
              color={finishCfg.ringColor}
              emissive={finishCfg.ringColor}
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>

      {/* ========================================================= */}
      {/* 4. FORCE-CANCELLING DUAL PASSIVE RADIATORS (radiator)     */}
      {/* ========================================================= */}
      <group ref={radiatorGroupRef} onClick={handlePointerClick('radiator')}>
        {/* Left Opposing Bass Radiator */}
        <mesh
          ref={radiatorLeftRef}
          position={[-bodyArgs[0] / 2 - 0.03, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          scale={[isSoundbar ? 0.6 : 1, 1, isSoundbar ? 0.6 : 1]}
          castShadow
        >
          <cylinderGeometry args={[0.36, 0.4, 0.08, 48]} />
          <meshStandardMaterial
            color={finishCfg.coreColor}
            metalness={0.88}
            roughness={0.22}
            emissive={finishCfg.ringColor}
            emissiveIntensity={0.2 + getEmissiveBoost('radiator') * 0.8}
          />
        </mesh>

        {/* Right Opposing Bass Radiator */}
        <mesh
          ref={radiatorRightRef}
          position={[bodyArgs[0] / 2 + 0.03, 0, 0]}
          rotation={[0, 0, -Math.PI / 2]}
          scale={[isSoundbar ? 0.6 : 1, 1, isSoundbar ? 0.6 : 1]}
          castShadow
        >
          <cylinderGeometry args={[0.36, 0.4, 0.08, 48]} />
          <meshStandardMaterial
            color={finishCfg.coreColor}
            metalness={0.88}
            roughness={0.22}
            emissive={finishCfg.ringColor}
            emissiveIntensity={0.2 + getEmissiveBoost('radiator') * 0.8}
          />
        </mesh>
      </group>

      {/* ========================================================= */}
      {/* 5. CLASS-D DSP AMP & HIGH-DENSITY BATTERY CORE (core)     */}
      {/* ========================================================= */}
      <group ref={coreGroupRef} onClick={handlePointerClick('core')}>
        {/* Internal Copper Heatsink & DSP Core Block */}
        <mesh
          position={[0, 0, -0.18]}
          scale={[bodyArgs[0] * 0.65, bodyArgs[1] * 0.62, 0.24]}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={finishCfg.coilColor}
            metalness={0.94}
            roughness={0.2}
            emissive={finishCfg.ringColor}
            emissiveIntensity={0.18 + getEmissiveBoost('core') * 0.9}
          />
        </mesh>

        {/* Rear Acoustic Heatsink Fins */}
        {[-0.36, -0.18, 0, 0.18, 0.36].map((xPos, idx) => (
          <mesh
            key={idx}
            position={[xPos, 0, -bodyArgs[2] / 2 - 0.01]}
            scale={[0.03, bodyArgs[1] * 0.55, 0.08]}
          >
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color="#262320"
              metalness={0.92}
              roughness={0.25}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};
