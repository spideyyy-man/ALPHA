import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { world } from '../../../world/state';
import { PALETTE } from '../../../world/palette';
import { SpeakerLite } from '../SpeakerLite';
import { BlobShadow } from '../BlobShadow';

/**
 * M3 PHASE 02: THE WORLD THROUGH YOU
 * Four lived human spaces positioned along a continuous architectural loop
 * cleanly outside Soundstage (z=-31), Sound Plaza (z=-52), and Studio (z=-72).
 * Each space conveys recent human presence through everyday objects, unfinished
 * activities, calibrated warm/cool lighting, and authentic ALPHA product integration.
 */
export const PersonaWorlds: React.FC = () => {
  const explorerGroupRef = useRef<THREE.Group>(null);
  const creatorGroupRef = useRef<THREE.Group>(null);
  const socialGroupRef = useRef<THREE.Group>(null);
  const sanctuaryGroupRef = useRef<THREE.Group>(null);

  const turntablePlatterRef = useRef<THREE.Group>(null);
  const fireGlowRef = useRef<THREE.PointLight>(null);

  const screenWashMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vec2 c = vUv - 0.5;
          float r = length(c * vec2(1.0, 1.4));
          float drift = sin(vUv.x * 3.1 + uTime * 0.4) * cos(vUv.y * 2.4 - uTime * 0.25) * 0.08;
          vec3 deep = vec3(0.06, 0.09, 0.15);
          vec3 silver = vec3(0.32, 0.44, 0.65);
          vec3 warm = vec3(0.55, 0.36, 0.2);
          float vignette = smoothstep(0.75, 0.12, r);
          vec3 col = mix(deep, mix(silver, warm, clamp(vUv.x * 0.6 + drift, 0.0, 1.0)), vignette * 0.65);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      screenWashMaterial.dispose();
    };
  }, [screenWashMaterial]);

  useFrame((state) => {
    const p = world.progress;
    const t = state.clock.getElapsedTime();

    const showExplorer = p >= 0.49 && p <= 0.62;
    const showCreator = p >= 0.55 && p <= 0.68;
    const showSocial = p >= 0.61 && p <= 0.74;
    const showSanctuary = p >= 0.67 && p <= 0.81;

    if (explorerGroupRef.current) explorerGroupRef.current.visible = showExplorer;
    if (creatorGroupRef.current) creatorGroupRef.current.visible = showCreator;
    if (socialGroupRef.current) socialGroupRef.current.visible = showSocial;
    if (sanctuaryGroupRef.current) sanctuaryGroupRef.current.visible = showSanctuary;

    if (showCreator && turntablePlatterRef.current && !world.reduced) {
      // Gentle ongoing vinyl LP spin showing someone just stepped away from the deck
      turntablePlatterRef.current.rotation.y = t * 1.1;
    }

    if (showSocial && fireGlowRef.current && !world.reduced) {
      fireGlowRef.current.intensity = 14 + Math.sin(t * 3.2) * 2.4 + Math.cos(t * 5.1) * 1.1;
    }

    if (showSanctuary && !world.reduced) {
      screenWashMaterial.uniforms.uTime.value = t;
    }
  });

  return (
    <group>
      {/* =================================================================== */}
      {/* WORLD 01 — THE EXPLORER: Coastal Trail Overlook & Camp Bench        */}
      {/* Center: [18, 0, -34]                                                */}
      {/* =================================================================== */}
      <group ref={explorerGroupRef} position={[18, 0, -34]} rotation={[0, -0.35, 0]}>
        {/* Wet Coastal Slate Ledge & Stepped Overlook Base */}
        <mesh position={[0, 0.14, 0]} receiveShadow>
          <cylinderGeometry args={[6.2, 6.8, 0.28, 36]} />
          <meshStandardMaterial color="#131922" roughness={0.28} metalness={0.35} />
        </mesh>
        <mesh position={[-1.4, 0.42, -1.8]}>
          <boxGeometry args={[4.4, 0.32, 2.8]} />
          <meshStandardMaterial color="#19212c" roughness={0.42} metalness={0.25} />
        </mesh>

        {/* Weathered Timber Camp Trail Table & Bench */}
        <group position={[0, 0.28, 0]}>
          {/* Bench Legs */}
          {[-1.35, 1.35].map((lx, idx) => (
            <mesh key={idx} position={[lx, 0.36, 0]}>
              <boxGeometry args={[0.14, 0.72, 1.15]} />
              <meshStandardMaterial color="#2c241d" roughness={0.85} />
            </mesh>
          ))}
          {/* Damp Timber Plank Surface */}
          <mesh position={[0, 0.76, 0]} receiveShadow>
            <boxGeometry args={[3.4, 0.1, 1.35]} />
            <meshStandardMaterial color="#42352a" roughness={0.48} metalness={0.12} />
          </mesh>

          {/* Topographic Trail Map Unfolded + River Stone Weight */}
          <mesh position={[-0.78, 0.82, 0.15]} rotation={[-Math.PI / 2, 0, 0.18]}>
            <planeGeometry args={[1.05, 0.72]} />
            <meshStandardMaterial color="#dcd4c4" roughness={0.78} />
          </mesh>
          <mesh position={[-1.12, 0.86, -0.08]}>
            <dodecahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial color="#3c424c" roughness={0.85} />
          </mesh>

          {/* Lit Hurricane Camp Lantern casting warm amber pool */}
          <group position={[-1.25, 0.81, -0.34]}>
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.11, 0.13, 0.1, 16]} />
              <meshStandardMaterial color="#2b2621" metalness={0.8} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.24, 16]} />
              <meshStandardMaterial
                color={PALETTE.sodium}
                emissive={PALETTE.sodium}
                emissiveIntensity={2.2}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.37, 0]}>
              <cylinderGeometry args={[0.06, 0.11, 0.06, 16]} />
              <meshStandardMaterial color="#2b2621" metalness={0.8} roughness={0.35} />
            </mesh>
            <pointLight position={[0, 0.45, 0]} color={PALETTE.sodium} intensity={14} distance={9} />
          </group>

          {/* Insulated Steel Trail Thermos & Enamel Camp Mug */}
          <mesh position={[-0.22, 0.99, -0.22]}>
            <cylinderGeometry args={[0.07, 0.075, 0.34, 18]} />
            <meshStandardMaterial color="#707882" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh position={[-0.04, 0.88, 0.18]}>
            <cylinderGeometry args={[0.06, 0.055, 0.13, 18]} />
            <meshStandardMaterial color="#d9d1c5" roughness={0.5} />
          </mesh>

          {/* Coiled Trail Rope + Stowed Expedition Pack at Side */}
          <mesh position={[1.15, 0.84, -0.28]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.2, 0.036, 12, 24]} />
            <meshStandardMaterial color="#8d5634" roughness={0.9} />
          </mesh>
          <mesh position={[1.38, 0.28, 0.45]} rotation={[0.15, -0.4, 0]}>
            <boxGeometry args={[0.52, 0.65, 0.32]} />
            <meshStandardMaterial color="#384036" roughness={0.88} />
          </mesh>

          {/* REAL ALPHA PRODUCT: ALPHA Nomad Pro ($229, IP67 Olive) resting flush on wet bench */}
          <group position={[0.48, 0.81, 0.08]} rotation={[0, -0.28, 0]}>
            <BlobShadow position={[0, 0.01, 0]} size={0.85} opacity={0.55} />
            <SpeakerLite
              productId="alpha-nomad-pro"
              formFactor="portable"
              finish="olive"
              scale={0.7}
              highlight={0.35}
            />
          </group>

          {/* Companion ALPHA Pulse Go ($129, Signal Vermilion) clipped near pack */}
          <group position={[1.38, 0.81, 0.24]} rotation={[0, -0.5, 0]}>
            <SpeakerLite
              productId="alpha-pulse-mini"
              formFactor="portable"
              finish="vermilion"
              scale={0.46}
              highlight={0.25}
            />
          </group>
        </group>

        {/* Cool Mist Twilight Coastal Sky Backlight */}
        <pointLight position={[-3.5, 5.2, -3.5]} color={PALETTE.cobalt} intensity={16} distance={18} />
      </group>

      {/* =================================================================== */}
      {/* WORLD 02 — THE CREATOR: Midnight Drafting & Vinyl Listening Loft    */}
      {/* Center: [34, 0, -42]                                                */}
      {/* =================================================================== */}
      <group ref={creatorGroupRef} position={[34, 0, -42]} rotation={[0, -1.1, 0]}>
        {/* Timber Studio Floor Plate */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[8.4, 0.16, 6.2]} />
          <meshStandardMaterial color="#181310" roughness={0.55} metalness={0.18} />
        </mesh>

        {/* Slatted Walnut Acoustic Rear Wall */}
        <group position={[0, 2.2, -2.5]}>
          <mesh position={[0, 0, -0.08]}>
            <boxGeometry args={[7.8, 4.2, 0.12]} />
            <meshStandardMaterial color="#110e0c" roughness={0.8} />
          </mesh>
          {Array.from({ length: 19 }, (_, idx) => (
            <mesh key={idx} position={[-3.6 + idx * 0.4, 0, 0.02]}>
              <boxGeometry args={[0.14, 4.1, 0.12]} />
              <meshStandardMaterial color="#4a3120" roughness={0.62} metalness={0.08} />
            </mesh>
          ))}
        </group>

        {/* Creator's Heavy Walnut Studio Desk */}
        <group position={[0, 0.16, 0]}>
          {[-2.2, 2.2].map((dx, i) => (
            <mesh key={i} position={[dx, 0.45, 0]}>
              <boxGeometry args={[0.12, 0.9, 1.35]} />
              <meshStandardMaterial color="#15171c" metalness={0.7} roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 0.94, 0]} receiveShadow>
            <boxGeometry args={[5.1, 0.1, 1.65]} />
            <meshStandardMaterial color="#482f1f" roughness={0.5} metalness={0.1} />
          </mesh>

          {/* Active Walnut-Plinth Turntable with Spinning Vinyl Record */}
          <group position={[0, 1.04, 0.06]}>
            <mesh>
              <boxGeometry args={[1.05, 0.09, 0.82]} />
              <meshStandardMaterial color="#3b2618" roughness={0.42} metalness={0.12} />
            </mesh>
            <group ref={turntablePlatterRef} position={[-0.08, 0.06, 0]}>
              <mesh>
                <cylinderGeometry args={[0.34, 0.34, 0.02, 32]} />
                <meshStandardMaterial color="#0b0c0f" roughness={0.18} metalness={0.55} />
              </mesh>
              <mesh position={[0, 0.012, 0]}>
                <cylinderGeometry args={[0.11, 0.11, 0.005, 24]} />
                <meshStandardMaterial color={PALETTE.sodium} roughness={0.4} />
              </mesh>
            </group>
            {/* Brass Tonearm Resting over LP */}
            <mesh position={[0.34, 0.08, 0.18]} rotation={[0, -0.42, 0]}>
              <boxGeometry args={[0.02, 0.02, 0.46]} />
              <meshStandardMaterial color="#d4a359" metalness={0.92} roughness={0.2} />
            </mesh>
          </group>

          {/* Unfinished Architecture Sketchbook + Caliper + Espresso Cup */}
          <mesh position={[0.92, 1.0, 0.34]} rotation={[-Math.PI / 2, 0, -0.14]}>
            <planeGeometry args={[0.68, 0.48]} />
            <meshStandardMaterial color="#efe8dc" roughness={0.82} />
          </mesh>
          <mesh position={[0.68, 1.05, -0.25]}>
            <cylinderGeometry args={[0.05, 0.042, 0.09, 18]} />
            <meshStandardMaterial color="#ded7cb" roughness={0.35} />
          </mesh>

          {/* Brushed Brass Architect Task Lamp shedding warm tungsten light */}
          <group position={[-0.88, 0.99, -0.45]}>
            <mesh position={[0, 0.25, 0]} rotation={[0.18, 0.35, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.55, 10]} />
              <meshStandardMaterial color="#1f2228" metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[0.12, 0.52, 0.15]} rotation={[0.45, 0, -0.2]}>
              <coneGeometry args={[0.14, 0.18, 18]} />
              <meshStandardMaterial color="#c9964a" metalness={0.88} roughness={0.22} />
            </mesh>
            <pointLight position={[0.18, 0.44, 0.22]} color="#ffbe6e" intensity={18} distance={9} />
          </group>

          {/* Leaned Vinyl Jacket Crate beside Desk */}
          <mesh position={[-1.95, 0.34, 0.45]} rotation={[0, 0.2, 0]}>
            <boxGeometry args={[0.65, 0.52, 0.55]} />
            <meshStandardMaterial color="#3c281c" roughness={0.78} />
          </mesh>

          {/* REAL ALPHA PRODUCT: Matched L/R ALPHA Reference Duo ($1,149) + Magnetic Iso-Docks ($79) flush on desk */}
          {[-1.52, 1.52].map((sx, idx) => (
            <group
              key={idx}
              position={[sx, 0.99, -0.08]}
              rotation={[0, sx < 0 ? 0.22 : -0.22, 0]}
            >
              {/* Magnetic Iso-Dock decoupling plinth flush on desk top */}
              <SpeakerLite
                productId="alpha-iso-dock"
                formFactor="portable"
                finish="titanium"
                scale={0.72}
                isAccessory
              />
              {/* Individual Left/Right matched Reference channel cabinet */}
              <group position={[0, 0.09, 0]}>
                <SpeakerLite
                  productId="alpha-monolith-01"
                  formFactor="monolith"
                  finish="brass"
                  scale={0.68}
                  highlight={0.25}
                />
              </group>
            </group>
          ))}
        </group>

        <pointLight position={[0, 4.5, 3]} color={PALETTE.bone} intensity={14} distance={16} />
      </group>

      {/* =================================================================== */}
      {/* WORLD 03 — THE SOCIAL ONE: Twilight Rooftop Hosting Terrace         */}
      {/* Center: [30, 0, -58]                                                */}
      {/* =================================================================== */}
      <group ref={socialGroupRef} position={[30, 0, -58]} rotation={[0, -2.0, 0]}>
        {/* Architectural Concrete Rooftop Terrace Slab */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[10.2, 0.16, 8.6]} />
          <meshStandardMaterial color="#171b24" roughness={0.62} metalness={0.22} />
        </mesh>

        {/* Glass & Steel Terrace Balustrade along Back Rim */}
        <group position={[0, 0.72, -4.15]}>
          <mesh>
            <boxGeometry args={[10.0, 0.95, 0.05]} />
            <meshStandardMaterial color="#1b263b" transparent opacity={0.32} metalness={0.85} roughness={0.12} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[10.1, 0.05, 0.08]} />
            <meshStandardMaterial color="#272d38" metalness={0.85} roughness={0.3} />
          </mesh>
        </group>

        {/* Sunken Travertine Fire-Bowl with Live Warm Ember Glow */}
        <group position={[-1.0, 0.22, 0.4]}>
          <mesh>
            <cylinderGeometry args={[0.92, 0.78, 0.34, 28]} />
            <meshStandardMaterial color="#2a2d34" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.52, 0.08, 10, 24]} />
            <meshStandardMaterial
              color="#ff7a2e"
              emissive="#ff6b22"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
          <pointLight ref={fireGlowRef} position={[0, 0.65, 0]} color="#ff853d" intensity={15} distance={13} />
        </group>

        {/* L-Shaped Outdoor Lounge Sofa with Cushions + Hosting Table with Drinks */}
        <group position={[-2.4, 0.36, -1.6]} rotation={[0, 0.35, 0]}>
          <mesh>
            <boxGeometry args={[2.8, 0.4, 1.0]} />
            <meshStandardMaterial color="#3c342e" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.32, -0.35]}>
            <boxGeometry args={[2.8, 0.42, 0.32]} />
            <meshStandardMaterial color="#c8bfb2" roughness={0.9} />
          </mesh>
          {/* Draped Woven Throw */}
          <mesh position={[0.75, 0.34, 0.12]} rotation={[0.1, 0.2, 0.15]}>
            <boxGeometry args={[0.72, 0.12, 0.75]} />
            <meshStandardMaterial color="#8f4c36" roughness={0.92} />
          </mesh>
        </group>

        {/* Compact Portable DJ Controller Booth + Beverage Tumblers */}
        <group position={[1.1, 0.16, -1.45]}>
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[1.65, 0.96, 0.72]} />
            <meshStandardMaterial color="#1f242e" roughness={0.5} metalness={0.35} />
          </mesh>
          {/* Mixer Decks */}
          <mesh position={[-0.36, 0.98, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.02, 24]} />
            <meshStandardMaterial color="#101216" metalness={0.8} roughness={0.22} />
          </mesh>
          <mesh position={[0.36, 0.98, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.02, 24]} />
            <meshStandardMaterial color="#101216" metalness={0.8} roughness={0.22} />
          </mesh>
          {/* Two Glass Tumblers resting on Corner */}
          {[0.62, 0.76].map((gx, gi) => (
            <mesh key={gi} position={[gx, 1.03, 0.22]}>
              <cylinderGeometry args={[0.04, 0.036, 0.11, 14]} />
              <meshStandardMaterial color="#9db8d4" transparent opacity={0.55} roughness={0.12} />
            </mesh>
          ))}
        </group>

        {/* REAL ALPHA PRODUCT: ALPHA Titan 800 ($849, 800W Party Tower) grounded beside DJ Booth */}
        <group position={[2.45, 0.16, -1.05]} rotation={[0, -0.45, 0]}>
          <BlobShadow position={[0, 0.01, 0]} size={1.6} opacity={0.6} />
          <SpeakerLite
            productId="alpha-titan-800"
            formFactor="party"
            finish="carbon"
            scale={1.08}
            highlight={0.45}
          />
        </group>

        <pointLight position={[2.5, 4.8, 2.5]} color={PALETTE.cobalt} intensity={14} distance={18} />
      </group>

      {/* =================================================================== */}
      {/* WORLD 04 — THE SANCTUARY BUILDER: Home Cinema Living Sanctuary      */}
      {/* Center: [16, 0, -64]                                                */}
      {/* =================================================================== */}
      <group ref={sanctuaryGroupRef} position={[16, 0, -64]} rotation={[0, -2.55, 0]}>
        {/* Warm Architectural Timber & Rug Floor Base */}
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[9.2, 0.16, 7.6]} />
          <meshStandardMaterial color="#18161a" roughness={0.55} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.17, 0.85]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.2, 3.8]} />
          <meshStandardMaterial color="#27242a" roughness={0.94} />
        </mesh>

        {/* Architectural Projection Screen Wall + Live Soft Film Glow */}
        <mesh position={[0, 2.45, -2.8]}>
          <boxGeometry args={[7.4, 4.6, 0.24]} />
          <meshStandardMaterial color="#101218" roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.75, -2.66]} material={screenWashMaterial}>
          <planeGeometry args={[5.4, 2.35]} />
        </mesh>

        {/* Fluted Oak Media Credenza */}
        <mesh position={[0, 0.56, -2.15]} receiveShadow>
          <boxGeometry args={[4.8, 0.72, 0.78]} />
          <meshStandardMaterial color="#422f22" roughness={0.58} metalness={0.1} />
        </mesh>

        {/* Deep Boucle Living Sofa & Cushions + Coffee Table with Open Book & Remote */}
        <group position={[0, 0.36, 1.85]}>
          <mesh>
            <boxGeometry args={[4.2, 0.42, 1.25]} />
            <meshStandardMaterial color="#d2c9bc" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.42, 0.48]}>
            <boxGeometry args={[4.2, 0.52, 0.32]} />
            <meshStandardMaterial color="#c4bbb0" roughness={0.92} />
          </mesh>
          <mesh position={[-1.25, 0.34, 0.15]} rotation={[0.15, 0.2, 0.1]}>
            <boxGeometry args={[0.62, 0.24, 0.52]} />
            <meshStandardMaterial color="#6e5440" roughness={0.9} />
          </mesh>
        </group>

        <group position={[0, 0.34, -0.05]}>
          <mesh>
            <boxGeometry args={[2.0, 0.34, 0.92]} />
            <meshStandardMaterial color="#252220" roughness={0.48} metalness={0.22} />
          </mesh>
          {/* Open Art Book & Brushed Remote */}
          <mesh position={[-0.36, 0.19, 0.08]} rotation={[0, 0.18, 0]}>
            <boxGeometry args={[0.46, 0.04, 0.34]} />
            <meshStandardMaterial color="#ebe4d7" roughness={0.8} />
          </mesh>
          <mesh position={[0.42, 0.19, -0.06]} rotation={[0, -0.35, 0]}>
            <boxGeometry args={[0.18, 0.025, 0.06]} />
            <meshStandardMaterial color="#101216" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>

        {/* REAL ALPHA PRODUCTS: ALPHA Arc Cinema Bar ($749, Atmos) flush on Credenza + Terra Sub ($499, 22 Hz) on Floor */}
        <group position={[0, 0.92, -2.05]}>
          <SpeakerLite
            productId="alpha-arc-atmos"
            formFactor="soundbar"
            finish="carbon"
            scale={0.92}
            highlight={0.3}
          />
        </group>
        <group position={[2.95, 0.16, -1.95]} rotation={[0, -0.18, 0]}>
          <BlobShadow position={[0, 0.01, 0]} size={1.15} opacity={0.55} />
          <SpeakerLite
            productId="alpha-terra-sub"
            formFactor="monolith"
            finish="carbon"
            scale={0.78}
            highlight={0.25}
          />
        </group>

        <pointLight position={[0, 3.8, -0.5]} color="#9ab8e8" intensity={12} distance={15} />
        <pointLight position={[-2.5, 2.2, 2.2]} color={PALETTE.sodium} intensity={10} distance={14} />
      </group>
    </group>
  );
};
