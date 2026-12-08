import React from 'react';
import { RoundedBox } from '@react-three/drei';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type CharacterExpression =
  | 'neutral'
  | 'happy'
  | 'surprised'
  | 'thinking'
  | 'sad'
  | 'excited';

export type CharacterGesture =
  | 'idle'
  | 'talk'
  | 'wave'
  | 'think'
  | 'excited'
  | 'nod';

export type HeadAccessory = 'none' | 'cap' | 'beanie' | 'hair-tuft' | 'glasses';

export interface StylizedCharacterConfig {
  id: string;
  name: string;
  skinColor: string;
  outfitColor: string;
  accentColor: string;
  hairColor: string;
  accessory?: HeadAccessory;
  hasGlasses?: boolean;
}

export interface StylizedCharacterProps {
  config: StylizedCharacterConfig;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  expression?: CharacterExpression;
  gesture?: CharacterGesture;
  isTalking?: boolean;
  /** Optional head turn angle in radians (e.g. looking toward another character) */
  lookYaw?: number;
  /** Seed offset so multiple characters don't blink in exact unison */
  phaseOffset?: number;
}

/**
 * Modular Stylized Clay / Chibi 3D Character Rig.
 * 100% driven by Remotion's useCurrentFrame() — supports multi-character storytelling,
 * automatic blinking, expressive brows, deterministic lip-sync, and body gestures.
 */
export const StylizedCharacter: React.FC<StylizedCharacterProps> = ({
  config,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  expression = 'neutral',
  gesture = 'idle',
  isTalking = false,
  lookYaw = 0,
  phaseOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame + phaseOffset) / fps;

  // Breathing & subtle bounce
  const breath = Math.sin(t * 2.6) * 0.03;
  const excitedHop = gesture === 'excited' ? Math.abs(Math.sin(t * 7.5)) * 0.24 : 0;

  // Deterministic blink every ~3.2 seconds
  const blinkCycle = (t * 0.95) % 3.2;
  const isBlinking = blinkCycle > 3.04 && blinkCycle < 3.16;
  const eyeScaleY = isBlinking ? 0.12 : expression === 'happy' ? 0.72 : 1.0;

  // Deterministic lip-sync when talking
  const talkWave = isTalking
    ? 0.35 + Math.abs(Math.sin(t * 17.0)) * 0.85 + Math.abs(Math.cos(t * 11.3)) * 0.35
    : 0.2;
  const mouthHeight = isTalking
    ? Math.min(0.14, 0.035 + talkWave * 0.075)
    : expression === 'surprised'
      ? 0.11
      : expression === 'happy' || expression === 'excited'
        ? 0.065
        : 0.032;
  const mouthWidth =
    expression === 'surprised'
      ? 0.11
      : expression === 'happy' || expression === 'excited'
        ? 0.24
        : isTalking
          ? 0.17
          : 0.16;

  // Head pitch & nod
  const headNod =
    gesture === 'nod'
      ? Math.sin(t * 8.0) * 0.18
      : isTalking
        ? Math.sin(t * 6.5) * 0.06
        : Math.sin(t * 1.8) * 0.03;
  const headTilt =
    gesture === 'think'
      ? 0.16
      : expression === 'surprised'
        ? -0.06
        : Math.sin(t * 1.4) * 0.04;

  // Arm rotations based on gesture
  let leftArmZ = 0.28 + Math.sin(t * 2.2) * 0.05;
  let rightArmZ = -0.28 - Math.sin(t * 2.2) * 0.05;
  let leftArmX = 0;
  let rightArmX = 0;

  if (gesture === 'wave') {
    rightArmZ = -2.45 + Math.sin(t * 12.0) * 0.32;
    rightArmX = -0.25;
  } else if (gesture === 'talk' || isTalking) {
    leftArmZ = 0.55 + Math.sin(t * 5.2) * 0.18;
    rightArmZ = -0.55 - Math.cos(t * 4.8) * 0.18;
    leftArmX = -0.45 + Math.sin(t * 4.5) * 0.18;
    rightArmX = -0.45 + Math.cos(t * 4.1) * 0.18;
  } else if (gesture === 'think') {
    rightArmZ = -1.1;
    rightArmX = -1.25;
    leftArmZ = 0.22;
  } else if (gesture === 'excited') {
    leftArmZ = 2.3 + Math.sin(t * 10) * 0.2;
    rightArmZ = -2.3 - Math.sin(t * 10) * 0.2;
  }

  // Eyebrow tilt per expression
  const browTiltLeft =
    expression === 'sad'
      ? 0.28
      : expression === 'thinking'
        ? -0.18
        : expression === 'surprised' || expression === 'excited'
          ? 0.12
          : 0.04;
  const browTiltRight =
    expression === 'sad'
      ? -0.28
      : expression === 'thinking'
        ? 0.24
        : expression === 'surprised' || expression === 'excited'
          ? -0.12
          : -0.04;
  const browY =
    expression === 'surprised' || expression === 'excited' ? 0.26 : 0.21;

  const clayRoughness = 0.58;

  return (
    <group
      position={[position[0], position[1] + excitedHop, position[2]]}
      rotation={rotation}
      scale={scale}
    >
      {/* Legs / Shoes */}
      <group position={[0, 0.26, 0]}>
        <mesh position={[-0.22, 0, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.13, 0.22, 12, 20]} />
          <meshStandardMaterial color="#1E293B" roughness={0.65} />
        </mesh>
        <mesh position={[0.22, 0, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.13, 0.22, 12, 20]} />
          <meshStandardMaterial color="#1E293B" roughness={0.65} />
        </mesh>
        {/* Shoes */}
        <RoundedBox args={[0.26, 0.14, 0.38]} radius={0.06} position={[-0.22, -0.19, 0.06]} castShadow>
          <meshStandardMaterial color={config.accentColor} roughness={0.5} />
        </RoundedBox>
        <RoundedBox args={[0.26, 0.14, 0.38]} radius={0.06} position={[0.22, -0.19, 0.06]} castShadow>
          <meshStandardMaterial color={config.accentColor} roughness={0.5} />
        </RoundedBox>
      </group>

      {/* Torso / Jacket */}
      <group position={[0, 0.92 + breath, 0]}>
        <RoundedBox args={[0.84, 0.88, 0.56]} radius={0.26} smoothness={4} castShadow receiveShadow>
          <meshStandardMaterial color={config.outfitColor} roughness={clayRoughness} metalness={0.05} />
        </RoundedBox>

        {/* Accent stripe / collar */}
        <mesh position={[0, 0.38, 0]} castShadow>
          <torusGeometry args={[0.28, 0.065, 16, 32]} />
          <meshStandardMaterial color={config.accentColor} roughness={0.5} />
        </mesh>
        <RoundedBox args={[0.16, 0.42, 0.08]} radius={0.04} position={[0, 0.04, 0.26]} castShadow>
          <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
        </RoundedBox>

        {/* Left Arm */}
        <group position={[-0.5, 0.24, 0]} rotation={[leftArmX, 0, leftArmZ]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <capsuleGeometry args={[0.11, 0.36, 12, 20]} />
            <meshStandardMaterial color={config.outfitColor} roughness={clayRoughness} />
          </mesh>
          <mesh position={[0, -0.52, 0]} castShadow>
            <sphereGeometry args={[0.125, 20, 20]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.55} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group position={[0.5, 0.24, 0]} rotation={[rightArmX, 0, rightArmZ]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <capsuleGeometry args={[0.11, 0.36, 12, 20]} />
            <meshStandardMaterial color={config.outfitColor} roughness={clayRoughness} />
          </mesh>
          <mesh position={[0, -0.52, 0]} castShadow>
            <sphereGeometry args={[0.125, 20, 20]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.55} />
          </mesh>
        </group>

        {/* Head Assembly */}
        <group position={[0, 0.92, 0]} rotation={[headNod, lookYaw, headTilt]}>
          {/* Head sphere/rounded cube */}
          <RoundedBox args={[0.96, 0.92, 0.88]} radius={0.4} smoothness={6} castShadow receiveShadow>
            <meshStandardMaterial color={config.skinColor} roughness={0.55} />
          </RoundedBox>

          {/* Ears */}
          <mesh position={[-0.49, -0.02, 0]} castShadow>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.55} />
          </mesh>
          <mesh position={[0.49, -0.02, 0]} castShadow>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial color={config.skinColor} roughness={0.55} />
          </mesh>

          {/* Eyes */}
          <group position={[0, 0.05, 0.41]}>
            {/* Left Eye */}
            <group position={[-0.19, 0, 0]} scale={[1, eyeScaleY, 1]}>
              <mesh>
                <sphereGeometry args={[0.085, 20, 20]} />
                <meshStandardMaterial color="#0F172A" roughness={0.12} metalness={0.1} />
              </mesh>
              <mesh position={[0.028, 0.028, 0.065]}>
                <sphereGeometry args={[0.024, 12, 12]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
            </group>

            {/* Right Eye */}
            <group position={[0.19, 0, 0]} scale={[1, eyeScaleY, 1]}>
              <mesh>
                <sphereGeometry args={[0.085, 20, 20]} />
                <meshStandardMaterial color="#0F172A" roughness={0.12} metalness={0.1} />
              </mesh>
              <mesh position={[0.028, 0.028, 0.065]}>
                <sphereGeometry args={[0.024, 12, 12]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
            </group>
          </group>

          {/* Eyebrows */}
          <RoundedBox
            args={[0.18, 0.045, 0.05]}
            radius={0.02}
            position={[-0.19, browY, 0.43]}
            rotation={[0, 0, browTiltLeft]}
          >
            <meshStandardMaterial color={config.hairColor} roughness={0.6} />
          </RoundedBox>
          <RoundedBox
            args={[0.18, 0.045, 0.05]}
            radius={0.02}
            position={[0.19, browY, 0.43]}
            rotation={[0, 0, browTiltRight]}
          >
            <meshStandardMaterial color={config.hairColor} roughness={0.6} />
          </RoundedBox>

          {/* Subtle Blush Cheeks */}
          <mesh position={[-0.29, -0.07, 0.39]} scale={[1.2, 0.7, 0.4]}>
            <sphereGeometry args={[0.065, 16, 16]} />
            <meshStandardMaterial color="#FB7185" roughness={0.8} transparent opacity={0.45} />
          </mesh>
          <mesh position={[0.29, -0.07, 0.39]} scale={[1.2, 0.7, 0.4]}>
            <sphereGeometry args={[0.065, 16, 16]} />
            <meshStandardMaterial color="#FB7185" roughness={0.8} transparent opacity={0.45} />
          </mesh>

          {/* Mouth (Lip-Sync Animated) */}
          <RoundedBox
            args={[mouthWidth, mouthHeight, 0.06]}
            radius={Math.min(mouthHeight / 2, 0.04)}
            position={[0, -0.18, 0.42]}
          >
            <meshStandardMaterial color="#7F1D1D" roughness={0.4} />
          </RoundedBox>

          {/* Optional Glasses */}
          {config.hasGlasses && (
            <group position={[0, 0.05, 0.46]}>
              <mesh position={[-0.19, 0, 0]}>
                <torusGeometry args={[0.135, 0.022, 12, 28]} />
                <meshStandardMaterial color="#1E293B" roughness={0.3} metalness={0.5} />
              </mesh>
              <mesh position={[0.19, 0, 0]}>
                <torusGeometry args={[0.135, 0.022, 12, 28]} />
                <meshStandardMaterial color="#1E293B" roughness={0.3} metalness={0.5} />
              </mesh>
              <mesh position={[0, 0.01, 0]}>
                <boxGeometry args={[0.12, 0.025, 0.025]} />
                <meshStandardMaterial color="#1E293B" roughness={0.3} metalness={0.5} />
              </mesh>
            </group>
          )}

          {/* Hair / Hat Accessory */}
          {config.accessory === 'hair-tuft' && (
            <group position={[0, 0.45, 0.02]}>
              <mesh position={[-0.12, 0.04, 0.05]} rotation={[0.1, 0, 0.35]} castShadow>
                <sphereGeometry args={[0.24, 20, 20]} />
                <meshStandardMaterial color={config.hairColor} roughness={0.65} />
              </mesh>
              <mesh position={[0.14, 0.06, 0.02]} rotation={[-0.1, 0, -0.25]} castShadow>
                <sphereGeometry args={[0.26, 20, 20]} />
                <meshStandardMaterial color={config.hairColor} roughness={0.65} />
              </mesh>
              <mesh position={[0, 0.02, -0.14]} castShadow>
                <sphereGeometry args={[0.38, 20, 20]} />
                <meshStandardMaterial color={config.hairColor} roughness={0.65} />
              </mesh>
            </group>
          )}

          {config.accessory === 'cap' && (
            <group position={[0, 0.4, 0.04]} rotation={[-0.08, 0, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.48, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
                <meshStandardMaterial color={config.accentColor} roughness={0.55} />
              </mesh>
              <RoundedBox args={[0.62, 0.07, 0.38]} radius={0.03} position={[0, 0.02, 0.38]} castShadow>
                <meshStandardMaterial color={config.accentColor} roughness={0.55} />
              </RoundedBox>
            </group>
          )}

          {config.accessory === 'beanie' && (
            <group position={[0, 0.38, -0.02]}>
              <mesh castShadow>
                <sphereGeometry args={[0.49, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                <meshStandardMaterial color={config.hairColor} roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.47, 0.07, 14, 32]} />
                <meshStandardMaterial color={config.accentColor} roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.52, 0]} castShadow>
                <sphereGeometry args={[0.11, 16, 16]} />
                <meshStandardMaterial color={config.accentColor} roughness={0.8} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
