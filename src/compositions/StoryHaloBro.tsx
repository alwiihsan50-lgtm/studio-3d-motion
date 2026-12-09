import React, { useLayoutEffect } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { getStylePreset } from '../styles/presets';
import { SceneStage } from '../components/3d/SceneStage';
import {
  CharacterExpression,
  CharacterGesture,
  StylizedCharacter,
  StylizedCharacterConfig,
} from '../components/3d/characters/StylizedCharacter';
import { CAST } from '../components/3d/characters/CharacterPresets';
import {
  ComicDialogueHUD,
  ComicShotHUD,
} from '../components/overlay/ComicDialogueHUD';
import { SFX } from '../lib/sfx';

const CAST_KASIR: StylizedCharacterConfig = {
  id: 'kasir',
  name: 'Kasir',
  skinColor: '#F8D1B4',
  outfitColor: '#EF4444',
  accentColor: '#FACC15',
  hairColor: '#1E293B',
  accessory: 'cap',
  hasGlasses: false,
};

interface HaloBroActorPose {
  pos: [number, number, number];
  rotY: number;
  expression: CharacterExpression;
  gesture: CharacterGesture;
  isTalking: boolean;
  lookYaw?: number;
  showSweat?: boolean;
  holdBasket?: boolean;
}

interface HaloBroShot extends ComicShotHUD {
  id: string;
  audioFile?: string;
  cameraFrom: [number, number, number];
  cameraTo: [number, number, number];
  lookAt: [number, number, number];
  kamu: HaloBroActorPose;
  teman: HaloBroActorPose;
  kasirTalking?: boolean;
}

/**
 * Exact frame-synced 15-shot storyboard for "Halo... Bro!" (720x1280 @ 24fps, 1802 frames = 75.1s)
 */
const HALO_BRO_SHOTS: HaloBroShot[] = [
  // 01: Berpapasan — Kamu menunjuk dramatis
  {
    id: '01_kamu_sapa',
    startFrame: 0,
    endFrame: 104,
    audioFile: 'voice/halo-bro/01_kamu_sapa.wav',
    speakerName: 'Kamu',
    speakerColor: '#2563EB',
    dialogue: 'Woy! Astaga, apa kabar?!',
    comicStamp: 'WOY!!',
    cameraFrom: [0, 2.3, 7.6],
    cameraTo: [0, 2.0, 6.4],
    lookAt: [0, 0.25, 0.2],
    kamu: { pos: [-1.05, -1.07, 0.3], rotY: 0.55, expression: 'excited', gesture: 'point', isTalking: true, lookYaw: 0.2, holdBasket: true },
    teman: { pos: [1.05, -1.07, 0.3], rotY: -0.55, expression: 'surprised', gesture: 'idle', isTalking: false, lookYaw: -0.2 },
  },
  // 02: Teman heboh
  {
    id: '02_teman_sapa',
    startFrame: 104,
    endFrame: 260,
    audioFile: 'voice/halo-bro/02_teman_sapa.wav',
    speakerName: 'Teman Lama',
    speakerColor: '#10B981',
    dialogue: 'Ehhh! Gila, udah lama banget nggak ketemu! Ke mana aja lo?!',
    comicStamp: 'EHHH!!',
    cameraFrom: [0.2, 1.8, 5.8],
    cameraTo: [0.55, 1.65, 4.9],
    lookAt: [0.4, 0.45, 0.2],
    kamu: { pos: [-0.95, -1.07, 0.3], rotY: 0.6, expression: 'happy', gesture: 'nod', isTalking: false, lookYaw: 0.2, holdBasket: true },
    teman: { pos: [0.95, -1.07, 0.3], rotY: -0.6, expression: 'excited', gesture: 'wave', isTalking: true, lookYaw: -0.2 },
  },
  // 03: VO Kamu Panik
  {
    id: '03_vo_kamu_1',
    startFrame: 260,
    endFrame: 454,
    audioFile: 'voice/halo-bro/03_vo_kamu_1.wav',
    speakerName: 'Kamu',
    speakerColor: '#2563EB',
    dialogue: 'Waduh. Muka familier banget. Temen kuliah? Temen SMA? Namanya siapa ya?!',
    isThought: true,
    comicStamp: 'PANIK!!',
    cameraFrom: [-0.25, 1.48, 3.6],
    cameraTo: [-0.55, 1.45, 2.95],
    lookAt: [-0.95, 0.72, 0.3],
    kamu: { pos: [-0.95, -1.07, 0.3], rotY: 0.45, expression: 'nervous', gesture: 'idle', isTalking: false, lookYaw: -0.1, showSweat: true, holdBasket: true },
    teman: { pos: [0.95, -1.07, 0.3], rotY: -0.6, expression: 'happy', gesture: 'idle', isTalking: false, lookYaw: -0.2 },
  },
  // 04: VO Teman Panik
  {
    id: '04_vo_teman_1',
    startFrame: 454,
    endFrame: 620,
    audioFile: 'voice/halo-bro/04_vo_teman_1.wav',
    speakerName: 'Teman Lama',
    speakerColor: '#10B981',
    dialogue: 'Mampus. Gue kenal mukanya. Siapa ya namanya? Jangan sampai ketahuan lupa.',
    isThought: true,
    comicStamp: 'MAMPUS!!',
    cameraFrom: [0.25, 1.48, 3.6],
    cameraTo: [0.55, 1.45, 2.95],
    lookAt: [0.95, 0.72, 0.3],
    kamu: { pos: [-0.95, -1.07, 0.3], rotY: 0.6, expression: 'nervous', gesture: 'idle', isTalking: false, showSweat: true, holdBasket: true },
    teman: { pos: [0.95, -1.07, 0.3], rotY: -0.45, expression: 'nervous', gesture: 'think', isTalking: false, lookYaw: 0.1, showSweat: true },
  },
  // 05: Perang taktik — Kamu pancing nama
  {
    id: '05_kamu_pancing',
    startFrame: 620,
    endFrame: 690,
    audioFile: 'voice/halo-bro/05_kamu_pancing.wav',
    speakerName: 'Kamu',
    speakerColor: '#2563EB',
    dialogue: 'Eh, lo masih di tempat yang lama?',
    cameraFrom: [-0.35, 1.5, 3.55],
    cameraTo: [-0.55, 1.48, 3.2],
    lookAt: [-0.95, 0.72, 0.3],
    kamu: { pos: [-0.95, -1.07, 0.3], rotY: 0.55, expression: 'happy', gesture: 'talk', isTalking: true, showSweat: true, holdBasket: true },
    teman: { pos: [0.95, -1.07, 0.3], rotY: -0.55, expression: 'nervous', gesture: 'idle', isTalking: false, showSweat: true },
  },
  // 06: Teman balikin pertanyaan
  {
    id: '06_teman_balik',
    startFrame: 690,
    endFrame: 771,
    audioFile: 'voice/halo-bro/06_teman_balik.wav',
    speakerName: 'Teman Lama',
    speakerColor: '#10B981',
    dialogue: 'Masih dong, lo juga masih sama yang dulu kan?',
    cameraFrom: [0.35, 1.5, 3.55],
    cameraTo: [0.55, 1.48, 3.2],
    lookAt: [0.95, 0.72, 0.3],
    kamu: { pos: [-0.95, -1.07, 0.3], rotY: 0.55, expression: 'nervous', gesture: 'idle', isTalking: false, showSweat: true, holdBasket: true },
    teman: { pos: [0.95, -1.07, 0.3], rotY: -0.55, expression: 'happy', gesture: 'talk', isTalking: true, showSweat: true },
  },
  // 07: Kamu jurus miss call
  {
    id: '07_kamu_hp',
    startFrame: 771,
    endFrame: 956,
    audioFile: 'voice/halo-bro/07_kamu_hp.wav',
    speakerName: 'Kamu',
    speakerColor: '#2563EB',
    dialogue: 'Hahaha iya dong! Eh, ngomong-ngomong, nomor HP lo masih yang lama nggak? Sini gue miss call.',
    comicStamp: 'TAKTIK JITU!',
    cameraFrom: [-0.3, 1.5, 3.6],
    cameraTo: [-0.6, 1.45, 3.1],
    lookAt: [-0.95, 0.72, 0.3],
    kamu: { pos: [-0.95, -1.07, 0.3], rotY: 0.55, expression: 'nervous', gesture: 'talk', isTalking: true, showSweat: true, holdBasket: true },
    teman: { pos: [0.95, -1.07, 0.3], rotY: -0.55, expression: 'surprised', gesture: 'idle', isTalking: false, showSweat: true },
  },
  // 08: Teman ngeles HP di mobil
  {
    id: '08_teman_hp',
    startFrame: 956,
    endFrame: 1139,
    audioFile: 'voice/halo-bro/08_teman_hp.wav',
    speakerName: 'Teman Lama',
    speakerColor: '#10B981',
    dialogue: 'Waduh, HP gue lagi di-cas di mobil nih! Eh, lo ketik aja nomor lo di catatan HP gue, biar gue save!',
    comicStamp: 'COUNTER!!',
    cameraFrom: [0.3, 1.5, 3.6],
    cameraTo: [0.6, 1.45, 3.1],
    lookAt: [0.95, 0.72, 0.3],
    kamu: { pos: [-0.95, -1.07, 0.3], rotY: 0.55, expression: 'surprised', gesture: 'idle', isTalking: false, showSweat: true, holdBasket: true },
    teman: { pos: [0.95, -1.07, 0.3], rotY: -0.55, expression: 'nervous', gesture: 'talk', isTalking: true, showSweat: true },
  },
  // 09: VO Kamu sadar dicontek balik
  {
    id: '09_vo_kamu_2',
    startFrame: 1139,
    endFrame: 1205,
    audioFile: 'voice/halo-bro/09_vo_kamu_2.wav',
    speakerName: 'Kamu',
    speakerColor: '#2563EB',
    dialogue: 'Sialan, dia juga mau nyontek nama!',
    isThought: true,
    comicStamp: 'DEG!!',
    cameraFrom: [-0.45, 1.45, 3.15],
    cameraTo: [-0.65, 1.45, 2.7],
    lookAt: [-0.95, 0.75, 0.3],
    kamu: { pos: [-0.95, -1.07, 0.3], rotY: 0.35, expression: 'surprised', gesture: 'think', isTalking: false, showSweat: true, holdBasket: true },
    teman: { pos: [0.95, -1.07, 0.3], rotY: -0.55, expression: 'nervous', gesture: 'idle', isTalking: false, showSweat: true },
  },
  // 10: Jurus Bro — Kamu
  {
    id: '10_kamu_bro',
    startFrame: 1205,
    endFrame: 1313,
    audioFile: 'voice/halo-bro/10_kamu_bro.wav',
    speakerName: 'Kamu',
    speakerColor: '#2563EB',
    dialogue: 'Yaudah deh Bro, kapan-kapan kita ngopi bareng anak-anak ya, Bro!',
    comicStamp: 'JURUS BRO!',
    cameraFrom: [0, 2.1, 6.4],
    cameraTo: [0, 2.0, 5.8],
    lookAt: [0, 0.35, 0.25],
    kamu: { pos: [-0.85, -1.07, 0.3], rotY: 0.6, expression: 'happy', gesture: 'highfive', isTalking: true, holdBasket: true },
    teman: { pos: [0.85, -1.07, 0.3], rotY: -0.6, expression: 'happy', gesture: 'nod', isTalking: false },
  },
  // 11: Jurus Man / Bro / Coy — Teman + tos & balik menjauh
  {
    id: '11_teman_bro',
    startFrame: 1313,
    endFrame: 1477,
    audioFile: 'voice/halo-bro/11_teman_bro.wav',
    speakerName: 'Teman Lama',
    speakerColor: '#10B981',
    dialogue: 'Siap, Man! Kabarin aja ya, Bro! Duluan ya, Coy!',
    comicStamp: 'BRO! MAN! COY!',
    cameraFrom: [0, 2.15, 6.6],
    cameraTo: [0, 2.35, 7.6],
    lookAt: [0, 0.3, 0.2],
    kamu: { pos: [-1.15, -1.07, 0.3], rotY: -1.1, expression: 'happy', gesture: 'walk', isTalking: false, holdBasket: true },
    teman: { pos: [1.15, -1.07, 0.3], rotY: 1.1, expression: 'excited', gesture: 'highfive', isTalking: true },
  },
  // 12: Ujung lorong kiri — Kamu bisik ke kamera
  {
    id: '12_kamu_bisik',
    startFrame: 1477,
    endFrame: 1542,
    audioFile: 'voice/halo-bro/12_kamu_bisik.wav',
    speakerName: 'Kamu',
    speakerColor: '#2563EB',
    dialogue: 'Untung dia nggak sadar gue lupa namanya.',
    isThought: true,
    cameraFrom: [-1.45, 1.48, 3.2],
    cameraTo: [-1.55, 1.46, 2.85],
    lookAt: [-1.55, 0.72, 0.55],
    kamu: { pos: [-1.55, -1.07, 0.55], rotY: 0.05, expression: 'happy', gesture: 'idle', isTalking: true, holdBasket: true },
    teman: { pos: [1.55, -1.07, 0.55], rotY: -0.05, expression: 'happy', gesture: 'idle', isTalking: false },
  },
  // 13: Ujung lorong kanan — Teman bisik ke kamera
  {
    id: '13_teman_bisik',
    startFrame: 1542,
    endFrame: 1607,
    audioFile: 'voice/halo-bro/13_teman_bisik.wav',
    speakerName: 'Teman Lama',
    speakerColor: '#10B981',
    dialogue: 'Untung dia nggak sadar gue lupa namanya.',
    isThought: true,
    cameraFrom: [1.45, 1.48, 3.2],
    cameraTo: [1.55, 1.46, 2.85],
    lookAt: [1.55, 0.72, 0.55],
    kamu: { pos: [-1.55, -1.07, 0.55], rotY: 0.05, expression: 'happy', gesture: 'idle', isTalking: false, holdBasket: true },
    teman: { pos: [1.55, -1.07, 0.55], rotY: -0.05, expression: 'happy', gesture: 'idle', isTalking: true },
  },
  // 14: Kasir memanggil "Pesanan atas nama... Budi!" (BGM STOP!)
  {
    id: '14_kasir',
    startFrame: 1607,
    endFrame: 1711,
    audioFile: 'voice/halo-bro/14_kasir.wav',
    speakerName: 'Kasir Minimarket',
    speakerColor: '#EF4444',
    dialogue: 'Pesanan atas nama... Budi!',
    comicStamp: 'BUDI?!',
    cameraFrom: [0, 1.85, 2.5],
    cameraTo: [0, 1.65, 1.5],
    lookAt: [0, 0.65, -2.2],
    kamu: { pos: [-0.85, -1.07, -0.55], rotY: Math.PI, expression: 'surprised', gesture: 'walk', isTalking: false, holdBasket: true },
    teman: { pos: [0.85, -1.07, -0.55], rotY: Math.PI, expression: 'surprised', gesture: 'walk', isTalking: false },
    kasirTalking: true,
  },
  // 15: Plot Twist Ending — Saling tatap wajah datar + Jangkrik!
  {
    id: '15_twist_cricket',
    startFrame: 1711,
    endFrame: 1802,
    speakerName: 'Budi & Budi',
    speakerColor: '#0F172A',
    dialogue: '... (Sama-sama bernama Budi)',
    comicStamp: 'KRIK... KRIK...',
    cameraFrom: [0, 1.85, 4.4],
    cameraTo: [0, 1.72, 3.85],
    lookAt: [0, 0.45, -0.6],
    kamu: { pos: [-0.75, -1.07, -0.65], rotY: 1.25, expression: 'flat', gesture: 'idle', isTalking: false, showSweat: true, holdBasket: true },
    teman: { pos: [0.75, -1.07, -0.65], rotY: -1.25, expression: 'flat', gesture: 'idle', isTalking: false, showSweat: true },
  },
];

export const HALO_BRO_TOTAL_FRAMES = 1802;

const getHaloShot = (frame: number): HaloBroShot =>
  HALO_BRO_SHOTS.find((s) => frame >= s.startFrame && frame < s.endFrame) ??
  HALO_BRO_SHOTS[HALO_BRO_SHOTS.length - 1];

const HaloShotCamera: React.FC = () => {
  const { camera } = useThree();
  const frame = useCurrentFrame();
  const shot = getHaloShot(frame);
  const localDur = Math.max(1, shot.endFrame - shot.startFrame - 1);
  const t = Math.min(1, Math.max(0, (frame - shot.startFrame) / localDur));

  useLayoutEffect(() => {
    camera.position.set(
      interpolate(t, [0, 1], [shot.cameraFrom[0], shot.cameraTo[0]]),
      interpolate(t, [0, 1], [shot.cameraFrom[1], shot.cameraTo[1]]),
      interpolate(t, [0, 1], [shot.cameraFrom[2], shot.cameraTo[2]]),
    );
    camera.lookAt(shot.lookAt[0], shot.lookAt[1], shot.lookAt[2]);
    camera.updateProjectionMatrix();
  }, [camera, shot, t]);

  return null;
};

/** Colorful Comic-Toon Minimarket Aisle + Cashier Counter 3D Set */
const MinimarketSet: React.FC<{ kasirTalking: boolean }> = ({ kasirTalking }) => {
  const shelfColors = ['#EF4444', '#3B82F6', '#FACC15', '#10B981', '#EC4899', '#F97316'];

  return (
    <group position={[0, -1.15, 0]}>
      {/* Bright Minimarket Tile Floor */}
      <RoundedBox args={[8.4, 0.35, 9.2]} radius={0.1} position={[0, -0.18, -0.4]} receiveShadow>
        <meshStandardMaterial color="#F8FAFC" roughness={0.6} />
      </RoundedBox>
      {/* Pop Center Aisle Stripes */}
      <mesh position={[0, 0.01, -0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.6, 8.6]} />
        <meshStandardMaterial color="#DBEAFE" roughness={0.65} />
      </mesh>
      <mesh position={[-1.35, 0.015, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.14, 8.6]} />
        <meshStandardMaterial color="#EF4444" />
      </mesh>
      <mesh position={[1.35, 0.015, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.14, 8.6]} />
        <meshStandardMaterial color="#FACC15" />
      </mesh>

      {/* Left & Right Colorful Snack Shelves */}
      {[-2.85, 2.85].map((xPos, sideIdx) => (
        <group key={sideIdx} position={[xPos, 0, 0.1]}>
          {/* Shelf Backboard */}
          <RoundedBox args={[0.7, 2.7, 4.6]} radius={0.08} position={[0, 1.35, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#E2E8F0" roughness={0.55} />
          </RoundedBox>
          {/* Red/Blue Top Trim */}
          <RoundedBox args={[0.8, 0.25, 4.7]} radius={0.05} position={[0, 2.75, 0]} castShadow>
            <meshStandardMaterial color={sideIdx === 0 ? '#EF4444' : '#2563EB'} roughness={0.4} />
          </RoundedBox>
          {/* Colorful Pop Snack Boxes on 3 tiers */}
          {[0.65, 1.35, 2.05].map((tierY, tIdx) =>
            [-1.6, -0.8, 0, 0.8, 1.6].map((zOff, bIdx) => (
              <RoundedBox
                key={`${tIdx}-${bIdx}`}
                args={[0.38, 0.42, 0.52]}
                radius={0.06}
                position={[sideIdx === 0 ? 0.34 : -0.34, tierY, zOff]}
                castShadow
              >
                <meshStandardMaterial
                  color={shelfColors[(tIdx * 5 + bIdx + sideIdx * 2) % shelfColors.length]}
                  roughness={0.42}
                />
              </RoundedBox>
            )),
          )}
        </group>
      ))}

      {/* Back Cashier Counter */}
      <group position={[0, 0, -2.5]}>
        <RoundedBox args={[3.4, 1.05, 0.9]} radius={0.08} position={[0, 0.52, 0.45]} castShadow receiveShadow>
          <meshStandardMaterial color="#2563EB" roughness={0.45} />
        </RoundedBox>
        <RoundedBox args={[3.55, 0.14, 1.02]} radius={0.05} position={[0, 1.08, 0.45]} castShadow>
          <meshStandardMaterial color="#FACC15" roughness={0.4} />
        </RoundedBox>
        {/* Tiny Register Monitor */}
        <RoundedBox args={[0.48, 0.36, 0.28]} radius={0.05} position={[0.75, 1.32, 0.45]} castShadow>
          <meshStandardMaterial color="#0F172A" roughness={0.35} />
        </RoundedBox>
        {/* Cashier Character standing behind counter */}
        <StylizedCharacter
          config={CAST_KASIR}
          position={[0, 0.08, -0.25]}
          rotation={[0, 0, 0]}
          scale={0.94}
          expression={kasirTalking ? 'happy' : 'neutral'}
          gesture={kasirTalking ? 'talk' : 'idle'}
          isTalking={kasirTalking}
          phaseOffset={61}
        />
      </group>
    </group>
  );
};

export const StoryHaloBro: React.FC = () => {
  const frame = useCurrentFrame();
  const preset = getStylePreset('comic-toon');
  const activeShot = getHaloShot(frame);

  return (
    <AbsoluteFill>
      <SceneStage preset={preset} useCustomCamera>
        <HaloShotCamera />

        <Sequence layout="none">
          <MinimarketSet kasirTalking={Boolean(activeShot.kasirTalking)} />

          {/* Kamu (Raka — SpongeBob Indo voice) */}
          <StylizedCharacter
            config={CAST.RAKA}
            position={activeShot.kamu.pos}
            rotation={[0, activeShot.kamu.rotY, 0]}
            scale={0.96}
            expression={activeShot.kamu.expression}
            gesture={activeShot.kamu.gesture}
            isTalking={activeShot.kamu.isTalking}
            lookYaw={activeShot.kamu.lookYaw}
            showSweat={activeShot.kamu.showSweat}
            holdBasket={activeShot.kamu.holdBasket}
            phaseOffset={0}
          />

          {/* Teman Lama (Bima — Patrick Indo voice) */}
          <StylizedCharacter
            config={CAST.BIMA}
            position={activeShot.teman.pos}
            rotation={[0, activeShot.teman.rotY, 0]}
            scale={0.96}
            expression={activeShot.teman.expression}
            gesture={activeShot.teman.gesture}
            isTalking={activeShot.teman.isTalking}
            lookYaw={activeShot.teman.lookYaw}
            showSweat={activeShot.teman.showSweat}
            phaseOffset={33}
          />
        </Sequence>
      </SceneStage>

      {/* Upbeat Comedy BGM — plays & accelerates until Cashier twist, then HARD STOPS! */}
      <Sequence from={0} durationInFrames={1605}>
        <Audio src={staticFile('voice/halo-bro/bgm_comedy.wav')} volume={0.19} loop />
      </Sequence>

      {/* Dialogue & VO Audio Tracks */}
      {HALO_BRO_SHOTS.map((shot) =>
        shot.audioFile ? (
          <Sequence
            key={shot.id}
            from={shot.startFrame + 2}
            durationInFrames={Math.max(10, shot.endFrame - shot.startFrame - 2)}
          >
            <Audio src={staticFile(shot.audioFile)} volume={1.0} />
          </Sequence>
        ) : null,
      )}

      {/* Awkward Cricket SFX at Plot Twist Ending */}
      <Sequence from={1712} durationInFrames={90}>
        <Audio src={staticFile('voice/halo-bro/sfx_cricket.wav')} volume={0.85} />
      </Sequence>

      {/* Crisp Comic Pop SFX on Key Transitions */}
      <Sequence from={0} durationInFrames={18}>
        <Audio src={SFX.DING} volume={0.18} />
      </Sequence>
      <Sequence from={260} durationInFrames={15}>
        <Audio src={SFX.TECH_BEEP} volume={0.22} />
      </Sequence>
      <Sequence from={1139} durationInFrames={15}>
        <Audio src={SFX.TECH_BEEP} volume={0.22} />
      </Sequence>
      <Sequence from={1607} durationInFrames={18}>
        <Audio src={SFX.DING} volume={0.28} />
      </Sequence>

      <ComicDialogueHUD
        episodeBadge="Comic Toon 3D · Komedi"
        episodeTitle="Halo... Bro! (Lupa Nama)"
        activeShot={activeShot}
      />
    </AbsoluteFill>
  );
};
