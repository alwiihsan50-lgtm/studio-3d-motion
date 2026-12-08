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

const STORY_SHOTS: StoryShot[] = [
  {
    id: 'shot-1-wide',
    label: 'Wide Establishing Two-Shot',
    startFrame: 0,
    endFrame: 185,
    cameraFrom: [0, 2.55, 8.6],
    cameraTo: [0, 2.35, 7.9],
    lookAt: [0, 0.25, 0],
    speakerName: 'Raka (SpongeBob)',
    speakerColor: '#4F46E5',
    dialogue: 'Eh Nada! Tahu gak kenapa langit di Mars warnanya oranye, bukan biru?',
    robotClip: 'Wave',
    actors: {
      raka: { expression: 'happy', gesture: 'wave', isTalking: true, lookYaw: 0.25 },
      nada: { expression: 'neutral', gesture: 'idle', isTalking: false, lookYaw: -0.25 },
    },
  },
  {
    id: 'shot-2-nada',
    label: 'Medium Close-Up Nada',
    startFrame: 185,
    endFrame: 355,
    cameraFrom: [0.35, 1.55, 3.65],
    cameraTo: [0.65, 1.48, 3.25],
    lookAt: [1.15, 0.72, 0.05],
    speakerName: 'Nada (Patrick)',
    speakerColor: '#EC4899',
    dialogue: 'Hah? Bukannya semua planet yang kena matahari langitnya pasti biru ya?',
    robotClip: 'Idle',
    actors: {
      raka: { expression: 'happy', gesture: 'idle', isTalking: false, lookYaw: 0.35 },
      nada: { expression: 'surprised', gesture: 'think', isTalking: true, lookYaw: -0.18 },
    },
  },
  {
    id: 'shot-3-raka',
    label: 'Reverse Close-Up Raka',
    startFrame: 355,
    endFrame: 540,
    cameraFrom: [-0.35, 1.55, 3.65],
    cameraTo: [-0.65, 1.48, 3.25],
    lookAt: [-1.1, 0.72, 0.05],
    speakerName: 'Raka (SpongeBob)',
    speakerColor: '#4F46E5',
    dialogue: 'Beda banget! Debu besi halus di Mars memantulkan cahaya jadi warna jingga!',
    robotClip: 'ThumbsUp',
    actors: {
      raka: { expression: 'excited', gesture: 'talk', isTalking: true, lookYaw: 0.18 },
      nada: { expression: 'happy', gesture: 'nod', isTalking: false, lookYaw: -0.35 },
    },
  },
];

/** Stylized miniature cafe/park diorama environment */
const MiniDioramaSet: React.FC = () => {
  return (
    <group position={[0, -1.15, 0]}>
      {/* Main rounded stage ground */}
      <RoundedBox args={[7.2, 0.5, 5.4]} radius={0.2} smoothness={4} position={[0, -0.25, 0]} receiveShadow>
        <meshStandardMaterial color="#E2E8F0" roughness={0.75} />
      </RoundedBox>
      {/* Subtle grass patch */}
      <RoundedBox args={[6.6, 0.12, 4.8]} radius={0.05} position={[0, 0.02, 0]} receiveShadow>
        <meshStandardMaterial color="#86EFAC" roughness={0.82} />
      </RoundedBox>
      {/* Warm pathway strip */}
      <RoundedBox args={[4.2, 0.14, 1.8]} radius={0.05} position={[0, 0.03, 0.25]} receiveShadow>
        <meshStandardMaterial color="#F8FAFC" roughness={0.72} />
      </RoundedBox>

      {/* Stylized Center Cafe Table */}
      <group position={[0, 0.08, 0.4]}>
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.07, 0.09, 0.84, 16]} />
          <meshStandardMaterial color="#64748B" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.56, 0.56, 0.08, 32]} />
          <meshStandardMaterial color="#FDE68A" roughness={0.55} />
        </mesh>
        {/* Two tiny coffee mugs */}
        <mesh position={[-0.2, 0.96, 0.05]} castShadow>
          <cylinderGeometry args={[0.075, 0.065, 0.15, 16]} />
          <meshStandardMaterial color="#4F46E5" roughness={0.4} />
        </mesh>
        <mesh position={[0.2, 0.96, -0.05]} castShadow>
          <cylinderGeometry args={[0.075, 0.065, 0.15, 16]} />
          <meshStandardMaterial color="#EC4899" roughness={0.4} />
        </mesh>
      </group>

      {/* Stylized Clay Trees in Background */}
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

export const StoryDialogueDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const preset = getStylePreset('clean-clay');
  const activeShot = getActiveShot(STORY_SHOTS, frame);

  const rakaState = activeShot.actors.raka;
  const nadaState = activeShot.actors.nada;

  return (
    <AbsoluteFill>
      <SceneStage preset={preset} useCustomCamera>
        <ShotCameraRig shots={STORY_SHOTS} />

        <Sequence layout="none">
          <MiniDioramaSet />

          {/* Character 1: Raka (left, facing slightly right toward Nada) */}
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

          {/* Character 2: Nada (right, facing slightly left toward Raka) */}
          <StylizedCharacter
            config={CAST.NADA}
            position={[1.12, -1.07, 0.08]}
            rotation={[0, -0.48, 0]}
            scale={0.94}
            expression={nadaState.expression}
            gesture={nadaState.gesture}
            isTalking={nadaState.isTalking}
            lookYaw={nadaState.lookYaw}
            phaseOffset={37}
          />

          {/* Character 3: Rigged GLB Companion Robot in Background */}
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

      {/* RVC Character Voiceover Tracks (SpongeBob Indo & Patrick Indo) */}
      <Sequence from={4} durationInFrames={180}>
        <Audio src={staticFile('voice/story-demo/shot1-spongebob.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={189} durationInFrames={165}>
        <Audio src={staticFile('voice/story-demo/shot2-patrick.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={359} durationInFrames={180}>
        <Audio src={staticFile('voice/story-demo/shot3-spongebob.wav')} volume={1.0} />
      </Sequence>

      {/* Subtle SFX on camera cuts */}
      <Sequence from={0} durationInFrames={25}>
        <Audio src={SFX.DING} volume={0.16} />
      </Sequence>
      <Sequence from={185} durationInFrames={18}>
        <Audio src={SFX.WHOOSH} volume={0.18} />
      </Sequence>
      <Sequence from={355} durationInFrames={18}>
        <Audio src={SFX.WHOOSH} volume={0.18} />
      </Sequence>

      <DialogueHUD
        preset={preset}
        episodeBadge="Storytelling 3D · Multi-Karakter"
        episodeTitle="Misteri Langit Oranye Mars"
        activeShot={activeShot}
      />
    </AbsoluteFill>
  );
};
