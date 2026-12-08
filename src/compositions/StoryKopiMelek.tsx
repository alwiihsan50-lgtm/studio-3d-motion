import React from 'react';
import { RoundedBox } from '@react-three/drei';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { getStylePreset } from '../styles/presets';
import { SceneStage } from '../components/3d/SceneStage';
import { StylizedCharacter } from '../components/3d/characters/StylizedCharacter';
import { CAST } from '../components/3d/characters/CharacterPresets';
import { RiggedGlbCharacter } from '../components/3d/characters/RiggedGlbCharacter';
import {
  getActiveShot,
  ShotCameraRig,
  StoryShot,
} from '../components/3d/StoryDirector';
import { DialogueHUD } from '../components/overlay/DialogueHUD';
import { SFX } from '../lib/sfx';

/**
 * Episode 02 — "Kenapa Kopi Bikin Melek?" (720x1280, 24fps, 432 frames = 18.0s)
 * Menggunakan aset 3D diorama kafe + 2 karakter chibi + robot rigged + suara SpongeBob & Patrick Indo.
 */
const KOPI_SHOTS: StoryShot[] = [
  {
    id: 'shot-1-wide',
    label: 'Wide Establishing Two-Shot',
    startFrame: 0,
    endFrame: 146,
    cameraFrom: [0, 2.55, 8.6],
    cameraTo: [0, 2.32, 7.8],
    lookAt: [0, 0.25, 0],
    speakerName: 'Raka (SpongeBob)',
    speakerColor: '#4F46E5',
    dialogue: 'Eh Nada! Kenapa ya tiap kali minum kopi, rasa ngantuk langsung hilang?',
    robotClip: 'Wave',
    actors: {
      raka: { expression: 'happy', gesture: 'talk', isTalking: true, lookYaw: 0.24 },
      nada: { expression: 'neutral', gesture: 'idle', isTalking: false, lookYaw: -0.24 },
    },
  },
  {
    id: 'shot-2-nada',
    label: 'Close-Up Nada',
    startFrame: 146,
    endFrame: 268,
    cameraFrom: [0.35, 1.52, 3.65],
    cameraTo: [0.65, 1.45, 3.22],
    lookAt: [1.12, 0.72, 0.05],
    speakerName: 'Nada (Patrick)',
    speakerColor: '#EC4899',
    dialogue: 'Wah, jangan-jangan di dalam kopi ada alarm kecil yang bangunin otak kita?',
    robotClip: 'Idle',
    actors: {
      raka: { expression: 'happy', gesture: 'idle', isTalking: false, lookYaw: 0.35 },
      nada: { expression: 'surprised', gesture: 'think', isTalking: true, lookYaw: -0.18 },
    },
  },
  {
    id: 'shot-3-raka',
    label: 'Reverse Close-Up Raka',
    startFrame: 268,
    endFrame: 432,
    cameraFrom: [-0.35, 1.52, 3.65],
    cameraTo: [-0.65, 1.45, 3.22],
    lookAt: [-1.1, 0.72, 0.05],
    speakerName: 'Raka (SpongeBob)',
    speakerColor: '#4F46E5',
    dialogue: 'Bukan alarm! Kafein itu nge-blok zat ngantuk di otak, makanya kita langsung melek lagi!',
    robotClip: 'ThumbsUp',
    actors: {
      raka: { expression: 'excited', gesture: 'talk', isTalking: true, lookYaw: 0.18 },
      nada: { expression: 'happy', gesture: 'nod', isTalking: false, lookYaw: -0.35 },
    },
  },
];

const CafeParkSet: React.FC = () => {
  const frame = useCurrentFrame();
  const steamRise = (frame % 36) / 36;

  return (
    <group position={[0, -1.15, 0]}>
      <RoundedBox args={[7.2, 0.5, 5.4]} radius={0.2} smoothness={4} position={[0, -0.25, 0]} receiveShadow>
        <meshStandardMaterial color="#E2E8F0" roughness={0.75} />
      </RoundedBox>
      <RoundedBox args={[6.6, 0.12, 4.8]} radius={0.05} position={[0, 0.02, 0]} receiveShadow>
        <meshStandardMaterial color="#86EFAC" roughness={0.82} />
      </RoundedBox>
      <RoundedBox args={[4.2, 0.14, 1.8]} radius={0.05} position={[0, 0.03, 0.25]} receiveShadow>
        <meshStandardMaterial color="#F8FAFC" roughness={0.72} />
      </RoundedBox>

      {/* Cafe Table + Two Hot Coffee Cups with rising steam spheres */}
      <group position={[0, 0.08, 0.4]}>
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.07, 0.09, 0.84, 16]} />
          <meshStandardMaterial color="#64748B" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.58, 0.58, 0.08, 32]} />
          <meshStandardMaterial color="#FDE68A" roughness={0.55} />
        </mesh>
        <mesh position={[-0.22, 0.97, 0.05]} castShadow>
          <cylinderGeometry args={[0.085, 0.07, 0.17, 16]} />
          <meshStandardMaterial color="#4F46E5" roughness={0.4} />
        </mesh>
        <mesh position={[0.22, 0.97, -0.05]} castShadow>
          <cylinderGeometry args={[0.085, 0.07, 0.17, 16]} />
          <meshStandardMaterial color="#EC4899" roughness={0.4} />
        </mesh>
        {/* Subtle animated coffee steam puffs */}
        <mesh position={[-0.22, 1.12 + steamRise * 0.28, 0.05]} scale={1 - steamRise * 0.45}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color="#FFFFFF" transparent opacity={0.55 * (1 - steamRise)} />
        </mesh>
        <mesh position={[0.22, 1.12 + ((steamRise + 0.5) % 1) * 0.28, -0.05]} scale={1 - ((steamRise + 0.5) % 1) * 0.45}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color="#FFFFFF" transparent opacity={0.55 * (1 - ((steamRise + 0.5) % 1))} />
        </mesh>
      </group>

      {/* Stylized Trees */}
      {[
        { pos: [-2.45, 0.08, -1.45] as [number, number, number], s: 1.05, c: '#34D399' },
        { pos: [2.4, 0.08, -1.55] as [number, number, number], s: 0.92, c: '#10B981' },
        { pos: [-1.7, 0.08, -1.95] as [number, number, number], s: 0.78, c: '#6EE7B7' },
      ].map((tree, idx) => (
        <group key={idx} position={tree.pos} scale={tree.s}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.15, 0.9, 14]} />
            <meshStandardMaterial color="#92400E" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.15, 0]} castShadow>
            <sphereGeometry args={[0.58, 24, 24]} />
            <meshStandardMaterial color={tree.c} roughness={0.72} />
          </mesh>
          <mesh position={[0.28, 1.48, 0.1]} castShadow>
            <sphereGeometry args={[0.36, 20, 20]} />
            <meshStandardMaterial color={tree.c} roughness={0.72} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const StoryKopiMelek: React.FC = () => {
  const frame = useCurrentFrame();
  const preset = getStylePreset('isometric-diorama');
  const activeShot = getActiveShot(KOPI_SHOTS, frame);

  const rakaState = activeShot.actors.raka;
  const nadaState = activeShot.actors.nada;

  return (
    <AbsoluteFill>
      <SceneStage preset={preset} useCustomCamera>
        <ShotCameraRig shots={KOPI_SHOTS} />

        <Sequence layout="none">
          <CafeParkSet />

          <StylizedCharacter
            config={CAST.RAKA}
            position={[-1.12, -1.07, 0.08]}
            rotation={[0, 0.48, 0]}
            scale={0.96}
            expression={rakaState.expression}
            gesture={rakaState.gesture}
            isTalking={rakaState.isTalking}
            lookYaw={rakaState.lookYaw}
            phaseOffset={0}
          />

          <StylizedCharacter
            config={CAST.NADA}
            position={[1.12, -1.07, 0.08]}
            rotation={[0, -0.48, 0]}
            scale={0.94}
            expression={nadaState.expression}
            gesture={nadaState.gesture}
            isTalking={nadaState.isTalking}
            lookYaw={nadaState.lookYaw}
            phaseOffset={29}
          />

          <RiggedGlbCharacter
            file="models/robot-expressive.glb"
            clipName={activeShot.robotClip ?? 'Idle'}
            position={[0, -1.07, -1.35]}
            rotation={[0, 0, 0]}
            scale={0.44}
            morphWeights={
              activeShot.id === 'shot-2-nada' ? { Surprised: 0.7 } : undefined
            }
          />
        </Sequence>
      </SceneStage>

      {/* RVC Character Voiceover Tracks */}
      <Sequence from={4} durationInFrames={140}>
        <Audio src={staticFile('voice/ep-kopi/shot1-spongebob.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={150} durationInFrames={116}>
        <Audio src={staticFile('voice/ep-kopi/shot2-patrick.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={272} durationInFrames={156}>
        <Audio src={staticFile('voice/ep-kopi/shot3-spongebob.wav')} volume={1.0} />
      </Sequence>

      {/* Subtle SFX on camera cuts */}
      <Sequence from={0} durationInFrames={20}>
        <Audio src={SFX.DING} volume={0.16} />
      </Sequence>
      <Sequence from={146} durationInFrames={15}>
        <Audio src={SFX.WHOOSH} volume={0.18} />
      </Sequence>
      <Sequence from={268} durationInFrames={15}>
        <Audio src={SFX.WHOOSH} volume={0.18} />
      </Sequence>

      <DialogueHUD
        preset={preset}
        episodeBadge="Fakta Cepat 3D · 720p Cloud"
        episodeTitle="Kenapa Kopi Bikin Melek?"
        activeShot={activeShot}
      />
    </AbsoluteFill>
  );
};
