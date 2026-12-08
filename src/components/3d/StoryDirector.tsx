import React, { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { interpolate, useCurrentFrame } from 'remotion';
import { CharacterExpression, CharacterGesture } from './characters/StylizedCharacter';

export interface CharacterBeatState {
  expression: CharacterExpression;
  gesture: CharacterGesture;
  isTalking: boolean;
  lookYaw?: number;
}

export interface StoryShot {
  id: string;
  label: string;
  startFrame: number;
  endFrame: number;
  cameraFrom: [number, number, number];
  cameraTo: [number, number, number];
  lookAt: [number, number, number];
  speakerName: string;
  speakerColor: string;
  dialogue: string;
  /** Character states keyed by character id (e.g. 'raka', 'nada') */
  actors: Record<string, CharacterBeatState>;
  /** Optional animation clip for rigged GLB companion (e.g. 'Wave', 'ThumbsUp', 'Idle') */
  robotClip?: string;
}

export const getActiveShot = (shots: StoryShot[], frame: number): StoryShot => {
  return (
    shots.find((s) => frame >= s.startFrame && frame < s.endFrame) ??
    shots[shots.length - 1]
  );
};

/**
 * Multi-shot cinematic camera controller for 3D character storytelling.
 * Performs clean editorial cuts between shots and smooth deterministic push-in/pan inside each shot.
 */
export const ShotCameraRig: React.FC<{ shots: StoryShot[] }> = ({ shots }) => {
  const { camera } = useThree();
  const frame = useCurrentFrame();
  const shot = getActiveShot(shots, frame);

  const localDuration = Math.max(1, shot.endFrame - shot.startFrame - 1);
  const t = Math.min(1, Math.max(0, (frame - shot.startFrame) / localDuration));

  useLayoutEffect(() => {
    const x = interpolate(t, [0, 1], [shot.cameraFrom[0], shot.cameraTo[0]]);
    const y = interpolate(t, [0, 1], [shot.cameraFrom[1], shot.cameraTo[1]]);
    const z = interpolate(t, [0, 1], [shot.cameraFrom[2], shot.cameraTo[2]]);

    camera.position.set(x, y, z);
    camera.lookAt(shot.lookAt[0], shot.lookAt[1], shot.lookAt[2]);
    camera.updateProjectionMatrix();
  }, [camera, shot, t]);

  return null;
};
