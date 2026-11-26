import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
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
import { QualityTier, QUALITY_PRESETS } from '../../../world/quality';
import { StudioViewPreset } from '../../../world/journey';
import { acousticEngine } from '../../../utils/audioEngine';
import { TransducerModel } from '../../3d/TransducerModel';
import { getRoundedBoxGeometry } from '../../3d/speakerGeometries';
import { getBrushedNormalTexture } from '../../../world/materials/acousticTextures';
import { BlobShadow } from '../BlobShadow';
import { setWorldCursor } from '../../ui/Cursor';

interface AtelierProps {
  quality: QualityTier;
  formFactor: SpeakerFormFactor;
  finish: MaterialFinish;
  grilleMaterial: AcousticGrilleMaterial;
  studioView: StudioViewPreset;
  soundEnabled: boolean;
  onSelectFinish: (finish: MaterialFinish) => void;
  dragRotationRef: React.MutableRefObject<{ x: number; y: number }>;
}

let rectLightsInited = false;

/**
 * ACT 05 — BESPOKE STUDIO: SIGNATURE PRODUCT-DESIGN LABORATORY
 * - Replaces flat background bars with chamfered anodized billet sample monoliths
 *   on machined bases with metallic brushed grain, beveled edge highlights & animated slide-forward selection.
 * - Calibrated dual-tier studio turntable with reflective floor, degree tick inlay,
 *   luminous infinity cove gradient, smooth accent light color transitions, and on-demand Internal Cutaway.
 */
export const Atelier: React.FC<AtelierProps> = ({
  quality,
  formFactor,
  finish,
  grilleMaterial,
  studioView,
  soundEnabled,
  onSelectFinish,
  dragRotationRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const modelStageRef = useRef<THREE.Group>(null);
  const sampleRefs = useRef<(THREE.Group | null)[]>([]);
  const keySpotRef = useRef<THREE.SpotLight>(null);
  const accentLightRef = useRef<THREE.PointLight>(null);
  const ringMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const smoothAccentColorRef = useRef(new THREE.Color(PALETTE.sodium));
  const targetAccentColorRef = useRef(new THREE.Color(PALETTE.sodium));
  const transitionEnvelopeRef = useRef<number>(0);
  const prevFormFactorRef = useRef<SpeakerFormFactor>(formFactor);

  const [hoveredSlab, setHoveredSlab] = useState<MaterialFinish | null>(null);

  const brushedNormal = useMemo(() => getBrushedNormalTexture(), []);
  const normalScale = useMemo(() => new THREE.Vector2(0.32, 0.32), []);

  // Chamfered machined anodized metal sample billet geometry (low-profile architectural specimen blocks that never clutter the hero speaker silhouette)
  const sampleBilletGeo = useMemo(
    () => getRoundedBoxGeometry(0.84, 1.18, 0.22, 4, 0.05),
    []
  );
  const sampleBaseGeo = useMemo(
    () => getRoundedBoxGeometry(0.96, 0.22, 0.46, 3, 0.03),
    []
  );

  // Subtle architectural studio cyclorama lighting backdrop shader
  const coveMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uAccent: { value: new THREE.Color(PALETTE.sodium) },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uAccent;
        varying vec2 vUv;
        void main() {
          vec3 bottom = vec3(0.055, 0.07, 0.10);
          vec3 mid = vec3(0.115, 0.145, 0.205);
          vec3 top = vec3(0.045, 0.058, 0.088);
          float h = vUv.y;
          vec3 base = mix(bottom, mid, smoothstep(0.0, 0.42, h));
          base = mix(base, top, smoothstep(0.42, 0.95, h));

          float centerGlow = smoothstep(0.45, 0.0, abs(vUv.x - 0.5)) * smoothstep(0.0, 0.38, h) * smoothstep(0.85, 0.32, h);
          vec3 col = base + uAccent * centerGlow * 0.11;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  // 24 calibrated degree tick positions around turntable perimeter
  const degreeTicks = useMemo(
    () => Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2),
    []
  );

  useEffect(() => {
    if (!rectLightsInited) {
      RectAreaLightUniformsLib.init();
      rectLightsInited = true;
    }
    return () => {
      coveMaterial.dispose();
    };
  }, [coveMaterial]);

  const activeFinishCfg =
    FINISH_CONFIGS.find((f) => f.id === finish) ?? FINISH_CONFIGS[0];

  useEffect(() => {
    targetAccentColorRef.current.set(activeFinishCfg.ringColor);
  }, [activeFinishCfg.ringColor]);

  // Trigger coordinated cinematic product + lighting transition when switching Studio models
  useEffect(() => {
    if (prevFormFactorRef.current !== formFactor) {
      prevFormFactorRef.current = formFactor;
      transitionEnvelopeRef.current = 1.0;
    }
  }, [formFactor]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const isVisible = world.progress >= 0.81;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    // Coordinated transition envelope (smoothly settles product rotation, elevation, scale & key light sweep)
    transitionEnvelopeRef.current = THREE.MathUtils.damp(
      transitionEnvelopeRef.current,
      0,
      5.5,
      dt
    );
    const env = transitionEnvelopeRef.current;

    if (modelStageRef.current) {
      modelStageRef.current.rotation.y = env * 0.58;
      modelStageRef.current.position.y = -env * 0.14;
      const stageScale = 1 - env * 0.07;
      modelStageRef.current.scale.setScalar(stageScale);
    }

    if (keySpotRef.current) {
      keySpotRef.current.intensity = 58 + env * 22;
      keySpotRef.current.position.x = 2.4 + Math.sin(env * Math.PI) * 1.4;
    }

    // Smooth studio lighting color transition between finishes
    smoothAccentColorRef.current.lerp(
      targetAccentColorRef.current,
      1 - Math.exp(-5.5 * dt)
    );
    coveMaterial.uniforms.uAccent.value.copy(smoothAccentColorRef.current);
    if (accentLightRef.current) {
      accentLightRef.current.color.copy(smoothAccentColorRef.current);
      accentLightRef.current.intensity = 20 + env * 12;
    }
    if (ringMatRef.current) {
      ringMatRef.current.color.copy(smoothAccentColorRef.current);
      ringMatRef.current.emissive.copy(smoothAccentColorRef.current);
    }

    // Smoothly slide selected & hovered anodized material samples forward along their peripheral radial arc
    for (let idx = 0; idx < FINISH_CONFIGS.length; idx++) {
      const grp = sampleRefs.current[idx];
      if (!grp) continue;
      const cfg = FINISH_CONFIGS[idx];
      // Wide peripheral arc keeps the center background behind the hero speaker 100% clean
      const angle = (idx < 2 ? -1.08 + idx * 0.38 : idx === 2 ? -0.34 : 0.34 + (idx - 3) * 0.38);
      const isSelected = cfg.id === finish;
      const isHovered = hoveredSlab === cfg.id;

      const baseR = 5.35;
      const pullForward = isSelected ? 0.52 : isHovered ? 0.26 : 0;
      const r = baseR - pullForward;
      const targetX = Math.sin(angle) * r;
      const targetZ = -Math.cos(angle) * r;
      const targetY = isSelected ? 0.16 : isHovered ? 0.08 : 0;

      grp.position.x = THREE.MathUtils.damp(grp.position.x, targetX, 7, dt);
      grp.position.y = THREE.MathUtils.damp(grp.position.y, targetY, 7, dt);
      grp.position.z = THREE.MathUtils.damp(grp.position.z, targetZ, 7, dt);
    }
  });

  const handleSlabClick =
    (id: MaterialFinish) => (e: ThreeEvent<MouseEvent>) => {
      if (world.station !== 'atelier') return;
      e.stopPropagation();
      acousticEngine.playClick(640);
      onSelectFinish(id);
    };

  const handleSlabOver =
    (id: MaterialFinish) => (e: ThreeEvent<PointerEvent>) => {
      if (world.station !== 'atelier') return;
      e.stopPropagation();
      setHoveredSlab(id);
      setWorldCursor('APPLY FINISH');
    };

  const handleSlabOut = () => {
    setHoveredSlab(null);
    setWorldCursor(null);
  };

  const useReflector = QUALITY_PRESETS[quality].reflector;

  return (
    <group ref={groupRef} position={[0, 0, -72]}>
      {/* Studio Laboratory Floor with Soft Reflection */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[8.4, 72]} />
        {useReflector ? (
          <MeshReflectorMaterial
            blur={[220, 70]}
            resolution={256}
            mixBlur={0.85}
            mixStrength={1.15}
            roughness={0.58}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#141925"
            metalness={0.58}
            mirror={0.38}
          />
        ) : (
          <meshStandardMaterial
            color="#141925"
            metalness={0.6}
            roughness={0.32}
          />
        )}
      </mesh>

      {/* Two-Tier Precision Machined Turntable Platter */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[2.55, 2.75, 0.1, 64]} />
        <meshStandardMaterial
          color="#171c27"
          metalness={0.82}
          roughness={0.28}
          normalMap={brushedNormal}
        />
      </mesh>
      <mesh position={[0, 0.125, 0]} receiveShadow>
        <cylinderGeometry args={[2.06, 2.12, 0.05, 64]} />
        <meshStandardMaterial
          color="#1f2532"
          metalness={0.86}
          roughness={0.24}
          normalMap={brushedNormal}
        />
      </mesh>

      {/* Calibrated Degree Measurement Ticks Around Turntable Ring */}
      {degreeTicks.map((ang, i) => (
        <mesh
          key={`tick-${i}`}
          position={[Math.sin(ang) * 2.34, 0.115, Math.cos(ang) * 2.34]}
          rotation={[0, ang, 0]}
        >
          <boxGeometry args={[i % 6 === 0 ? 0.025 : 0.012, 0.008, i % 6 === 0 ? 0.14 : 0.075]} />
          <meshStandardMaterial
            color={i % 6 === 0 ? PALETTE.sodium : '#687182'}
            emissive={i % 6 === 0 ? PALETTE.sodium : '#000000'}
            emissiveIntensity={i % 6 === 0 ? 0.7 : 0}
          />
        </mesh>
      ))}

      {/* Outer Hairline Studio Floor Measurement Ring */}
      <mesh position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.65, 0.014, 12, 72]} />
        <meshStandardMaterial
          color={PALETTE.cobalt}
          emissive={PALETTE.cobalt}
          emissiveIntensity={0.65}
          toneMapped={false}
        />
      </mesh>

      {/* Dynamic Finish-Reactive Machined Turntable Bevel Ring */}
      <mesh position={[0, 0.155, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.04, 0.016, 16, 72]} />
        <meshStandardMaterial
          ref={ringMatRef}
          color={activeFinishCfg.ringColor}
          metalness={0.92}
          roughness={0.2}
          emissive={activeFinishCfg.ringColor}
          emissiveIntensity={0.42}
        />
      </mesh>

      <BlobShadow position={[0, 0.155, 0]} size={2.9} opacity={0.62} />

      {/* Architectural Studio Infinity Cove with Subtle Vertical Gradient */}
      <mesh position={[0, 3.2, 0]} rotation={[0, Math.PI / 2, 0]} material={coveMaterial}>
        <cylinderGeometry args={[8.4, 8.4, 6.8, 56, 1, true, 0, Math.PI]} />
      </mesh>

      {/* Overhead Studio Overhead Rig Bar (subtle lab silhouette framing reflections) */}
      <mesh position={[0, 4.95, 1.4]}>
        <boxGeometry args={[5.8, 0.07, 0.14]} />
        <meshStandardMaterial color="#181c24" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, 4.9, 1.4]}>
        <boxGeometry args={[4.4, 0.025, 0.08]} />
        <meshStandardMaterial
          color="#fff6e8"
          emissive="#fff6e8"
          emissiveIntensity={1.4}
          toneMapped={false}
        />
      </mesh>

      {/* Sculpted Studio Multi-Point Lighting Rig */}
      <spotLight
        ref={keySpotRef}
        position={[2.4, 7.2, 5.4]}
        angle={0.55}
        penumbra={0.85}
        intensity={58}
        distance={24}
        color="#fff5e6"
      />
      <pointLight
        position={[-1.4, 2.3, 5.2]}
        intensity={26}
        distance={16}
        color="#e2ebfc"
      />
      {/* Rear-side rim illumination so Rear I/O view and chamfered edges gleam */}
      <pointLight
        position={[-2.2, 2.8, -4.6]}
        intensity={24}
        distance={16}
        color="#c6d8fa"
      />
      <pointLight
        ref={accentLightRef}
        position={[3.2, 2.6, 2.4]}
        intensity={20}
        distance={16}
        color={activeFinishCfg.ringColor}
      />
      {quality !== 'low' && (
        <>
          <rectAreaLight
            width={4.6}
            height={3.2}
            intensity={4.2}
            color={activeFinishCfg.ringColor}
            position={[-4.2, 3.2, 3.6]}
            rotation={[0, 0.72, 0]}
          />
          <rectAreaLight
            width={4.6}
            height={3.2}
            intensity={3.8}
            color={PALETTE.bone}
            position={[4.2, 3.4, 3.6]}
            rotation={[0, -0.72, 0]}
          />
        </>
      )}

      {/* Configured Hero Turntable Speaker Stage (coordinated transition on model/configuration change) */}
      <group ref={modelStageRef}>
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
          scale={formFactor === 'soundbar' ? 0.94 : 1.16}
          position={[0, 1.56, 0]}
          getExplosion={() => (studioView === 'cutaway' ? 0.92 : 0)}
          explosionScale={1.38}
          enclosureLift={1.1}
          diagonalFan
          autoSpin={world.station === 'atelier' && studioView === 'hero'}
          dragRotationRef={dragRotationRef}
          soundEnabled={soundEnabled}
          isReducedMotion={world.reduced}
        />
      </group>

      {/* Five Sculpted Beveled Anodized Material Sample Blocks on Peripheral Laboratory Plinths */}
      {FINISH_CONFIGS.map((f, idx) => {
        const angle = (idx < 2 ? -1.08 + idx * 0.38 : idx === 2 ? -0.34 : 0.34 + (idx - 3) * 0.38);
        const r = 5.35;
        const x = Math.sin(angle) * r;
        const z = -Math.cos(angle) * r;
        const isSelected = f.id === finish;
        const isHovered = hoveredSlab === f.id;

        return (
          <group
            key={f.id}
            ref={(el) => {
              sampleRefs.current[idx] = el;
            }}
            position={[x, 0, z]}
            rotation={[0, -angle, 0]}
            onClick={handleSlabClick(f.id)}
            onPointerOver={handleSlabOver(f.id)}
            onPointerOut={handleSlabOut}
          >
            {/* Dark Anodized Specimen Plinth Base */}
            <mesh geometry={sampleBaseGeo} position={[0, 0.11, 0]} receiveShadow>
              <meshStandardMaterial
                color={isSelected ? '#252b38' : '#12161f'}
                metalness={0.88}
                roughness={0.28}
              />
            </mesh>

            {/* Tilted CNC Anodized Billet Material Sample Block + Embedded Turned Swatch Core */}
            <group position={[0, 0.82, 0]} rotation={[-0.12, 0, 0]}>
              <mesh
                geometry={sampleBilletGeo}
                castShadow
                receiveShadow
              >
                <meshPhysicalMaterial
                  color={f.chassisColor}
                  metalness={f.metalness}
                  roughness={Math.max(0.16, f.roughness - 0.04)}
                  clearcoat={0.48}
                  clearcoatRoughness={0.2}
                  envMapIntensity={isSelected ? 2.1 : isHovered ? 1.75 : 1.35}
                  normalMap={brushedNormal}
                  normalScale={normalScale}
                  emissive={f.ringColor}
                  emissiveIntensity={isSelected ? 0.14 : isHovered ? 0.08 : 0}
                />
              </mesh>

              {/* Turned Solid Anodized Swatch Disc Inset on Front Face */}
              <mesh position={[0, 0.12, 0.115]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.24, 0.24, 0.03, 32]} />
                <meshPhysicalMaterial
                  color={f.primaryColor}
                  metalness={Math.min(1, f.metalness + 0.08)}
                  roughness={Math.max(0.12, f.roughness - 0.08)}
                  clearcoat={0.6}
                  normalMap={brushedNormal}
                />
              </mesh>
              <mesh position={[0, 0.12, 0.132]}>
                <torusGeometry args={[0.245, 0.01, 12, 36]} />
                <meshStandardMaterial
                  color={f.ringColor}
                  metalness={0.92}
                  roughness={0.2}
                  emissive={f.ringColor}
                  emissiveIntensity={isSelected ? 0.65 : isHovered ? 0.35 : 0.15}
                />
              </mesh>

              {/* Recessed Horizontal Acoustic Slit Inlay */}
              <mesh position={[0, -0.32, 0.115]}>
                <boxGeometry args={[0.48, 0.018, 0.012]} />
                <meshStandardMaterial
                  color={f.ringColor}
                  metalness={0.9}
                  roughness={0.2}
                  emissive={f.ringColor}
                  emissiveIntensity={isSelected ? 0.85 : isHovered ? 0.45 : 0.2}
                />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
};
