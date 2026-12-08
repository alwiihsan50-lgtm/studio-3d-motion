import React, { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { StylePreset } from '../../../styles/types';

interface AssetProps {
  preset: StylePreset;
  position?: [number, number, number];
  scale?: number;
}

/** Deterministic pseudo-random generator (mulberry32) so frames never flicker */
const seededRandom = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Adaptive base plinth matching the active style preset */
export const StagePlinth: React.FC<AssetProps> = ({
  preset,
  position = [0, -1.35, 0],
  scale = 1,
}) => {
  const { materials } = preset;

  if (preset.id === 'isometric-diorama') {
    return (
      <group position={position} scale={scale}>
        <RoundedBox args={[4.4, 0.55, 4.4]} radius={0.14} smoothness={4} receiveShadow castShadow>
          <meshStandardMaterial
            color={materials.stageTop}
            roughness={materials.roughness}
            metalness={materials.metalness}
          />
        </RoundedBox>
        <RoundedBox
          args={[4.6, 0.24, 4.6]}
          radius={0.1}
          smoothness={4}
          position={[0, -0.32, 0]}
          receiveShadow
        >
          <meshStandardMaterial color={materials.stageBase} roughness={0.7} metalness={0.05} />
        </RoundedBox>
      </group>
    );
  }

  return (
    <group position={position} scale={scale}>
      <mesh receiveShadow castShadow>
        <cylinderGeometry args={[2.35, 2.55, 0.42, 48]} />
        <meshStandardMaterial
          color={materials.stageTop}
          roughness={materials.roughness}
          metalness={materials.metalness}
        />
      </mesh>
      {preset.id === 'dark-glass' && (
        <mesh position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.15, 2.32, 64]} />
          <meshStandardMaterial
            color={materials.primary}
            emissive={materials.primary}
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
};

/** Hero animated atom / tech core with orbiting rings */
export const CoreAtom3D: React.FC<AssetProps> = ({
  preset,
  position = [0, 0.45, 0],
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { materials } = preset;

  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const floatY = Math.sin(frame * 0.08) * 0.14;
  const rotY = frame * 0.032;
  const rotX = frame * 0.022;

  return (
    <group position={[position[0], position[1] + floatY, position[2]]} scale={scale * enter}>
      {/* Core sphere */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[0.78, 48, 48]} />
        {materials.useGlassAccent ? (
          <meshPhysicalMaterial
            color={materials.primary}
            roughness={0.12}
            metalness={0.2}
            transmission={0.65}
            thickness={1.2}
            ior={1.45}
            emissive={materials.primary}
            emissiveIntensity={0.4}
          />
        ) : (
          <meshStandardMaterial
            color={materials.primary}
            roughness={materials.roughness}
            metalness={materials.metalness}
          />
        )}
      </mesh>

      {/* Inner energy core for dark glass */}
      {materials.useGlassAccent && (
        <mesh>
          <icosahedronGeometry args={[0.38, 1]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive={materials.secondary}
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Orbit Ring 1 */}
      <group rotation={[0.6 + rotX * 0.4, rotY, 0.25]}>
        <mesh castShadow>
          <torusGeometry args={[1.38, 0.065, 24, 72]} />
          <meshStandardMaterial
            color={materials.secondary}
            roughness={materials.roughness}
            metalness={materials.metalness}
            emissive={materials.useGlassAccent ? materials.secondary : '#000000'}
            emissiveIntensity={materials.useGlassAccent ? 1.2 : 0}
            toneMapped={!materials.useGlassAccent}
          />
        </mesh>
        <mesh position={[1.38, 0, 0]} castShadow>
          <sphereGeometry args={[0.18, 24, 24]} />
          <meshStandardMaterial
            color={materials.accent}
            roughness={0.3}
            metalness={0.2}
            emissive={materials.useGlassAccent ? materials.accent : '#000000'}
            emissiveIntensity={materials.useGlassAccent ? 1.5 : 0}
            toneMapped={!materials.useGlassAccent}
          />
        </mesh>
      </group>

      {/* Orbit Ring 2 */}
      <group rotation={[-0.75, -rotY * 0.85, 0.8]}>
        <mesh castShadow>
          <torusGeometry args={[1.65, 0.045, 20, 72]} />
          <meshStandardMaterial
            color={materials.accent}
            roughness={materials.roughness}
            metalness={materials.metalness}
            emissive={materials.useGlassAccent ? materials.primary : '#000000'}
            emissiveIntensity={materials.useGlassAccent ? 1.0 : 0}
            toneMapped={!materials.useGlassAccent}
          />
        </mesh>
      </group>
    </group>
  );
};

/** 3D animated metric bar chart for data-driven explainers */
export const DataBars3D: React.FC<AssetProps & { values?: number[] }> = ({
  preset,
  position = [0, -1.05, 0],
  scale = 1,
  values = [0.85, 1.45, 2.05, 2.65],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { materials } = preset;
  const barColors = [materials.neutral, materials.accent, materials.secondary, materials.primary];

  return (
    <group position={position} scale={scale}>
      {values.map((targetH, idx) => {
        const grow = spring({
          frame: Math.max(0, frame - idx * 6),
          fps,
          config: { damping: 13, stiffness: 120 },
        });
        const h = Math.max(0.08, targetH * grow);
        const x = (idx - (values.length - 1) / 2) * 0.78;
        const isLast = idx === values.length - 1;

        return (
          <RoundedBox
            key={idx}
            args={[0.52, h, 0.52]}
            radius={0.1}
            smoothness={4}
            position={[x, h / 2, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={barColors[idx % barColors.length]}
              roughness={materials.roughness}
              metalness={materials.metalness}
              emissive={
                materials.useGlassAccent && isLast ? materials.primary : '#000000'
              }
              emissiveIntensity={materials.useGlassAccent && isLast ? 1.2 : 0}
              toneMapped={!(materials.useGlassAccent && isLast)}
            />
          </RoundedBox>
        );
      })}
    </group>
  );
};

/** Floating modular cards / cubes for isometric diorama & step explainers */
export const FloatingCards3D: React.FC<AssetProps> = ({
  preset,
  position = [0, 0.25, 0],
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { materials } = preset;

  const items: Array<{ pos: [number, number, number]; size: [number, number, number]; color: string; delay: number }> = [
    { pos: [-1.1, 0.1, 0.7], size: [0.95, 0.95, 0.95], color: materials.primary, delay: 0 },
    { pos: [0.95, 0.45, -0.5], size: [1.1, 1.4, 1.1], color: materials.secondary, delay: 6 },
    { pos: [-0.2, 0.85, -0.9], size: [0.85, 0.85, 0.85], color: materials.accent, delay: 12 },
    { pos: [0.7, -0.15, 0.95], size: [0.75, 0.55, 0.75], color: materials.neutral, delay: 16 },
  ];

  return (
    <group position={position} scale={scale}>
      {items.map((item, idx) => {
        const enter = spring({
          frame: Math.max(0, frame - item.delay),
          fps,
          config: { damping: 14, stiffness: 120 },
        });
        const bob = Math.sin(frame * 0.07 + idx * 1.4) * 0.09;
        return (
          <RoundedBox
            key={idx}
            args={item.size}
            radius={0.14}
            smoothness={4}
            position={[item.pos[0], item.pos[1] + bob, item.pos[2]]}
            rotation={[0, frame * 0.012 * (idx % 2 === 0 ? 1 : -1), 0]}
            scale={enter}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={item.color}
              roughness={materials.roughness}
              metalness={materials.metalness}
            />
          </RoundedBox>
        );
      })}
    </group>
  );
};

/** Seeded atmospheric particles — deterministic & flicker-free */
export const AmbientParticles3D: React.FC<{
  preset: StylePreset;
  count?: number;
  seed?: number;
}> = ({ preset, count = 24, seed = 42 }) => {
  const frame = useCurrentFrame();
  const particles = useMemo(() => {
    const rand = seededRandom(seed);
    return Array.from({ length: count }, (_, i) => ({
      x: (rand() - 0.5) * 5.6,
      y: (rand() - 0.5) * 2.2 + 0.05,
      z: (rand() - 0.5) * 3.6 - 0.8,
      r: 0.035 + rand() * 0.05,
      speed: 0.03 + rand() * 0.04,
      phase: rand() * Math.PI * 2,
      colorIdx: i % 3,
    }));
  }, [count, seed]);

  const palette = [
    preset.materials.primary,
    preset.materials.secondary,
    preset.materials.accent,
  ];

  return (
    <group>
      {particles.map((p, i) => {
        const y = p.y + Math.sin(frame * p.speed + p.phase) * 0.25;
        return (
          <mesh key={i} position={[p.x, y, p.z]}>
            <sphereGeometry args={[p.r, 12, 12]} />
            <meshStandardMaterial
              color={palette[p.colorIdx]}
              emissive={preset.enableBloom ? palette[p.colorIdx] : '#000000'}
              emissiveIntensity={preset.enableBloom ? 1.3 : 0}
              roughness={0.35}
              toneMapped={!preset.enableBloom}
            />
          </mesh>
        );
      })}
    </group>
  );
};
