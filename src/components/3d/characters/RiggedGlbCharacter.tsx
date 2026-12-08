import React, { useLayoutEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

export interface RiggedGlbCharacterProps {
  /** Path relative to public/, e.g. "models/robot-expressive.glb" */
  file: string;
  /** Animation clip name inside the GLB, e.g. "Idle", "Wave", "Walking", "ThumbsUp" */
  clipName?: string;
  /** Playback speed multiplier for the animation clip */
  timeScale?: number;
  /** Optional morphTarget weights, e.g. { Surprised: 0.8, Angry: 0 } */
  morphWeights?: Record<string, number>;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Start offset in seconds for clip phase */
  timeOffsetSec?: number;
}

/**
 * Deterministic Rigged GLB Character Engine for Remotion.
 * Uses SkeletonUtils.clone() so multiple instances of the same GLB can act independently,
 * and scrubs THREE.AnimationMixer strictly via mixer.setTime(frame / fps) — zero flicker!
 */
export const RiggedGlbCharacter: React.FC<RiggedGlbCharacterProps> = ({
  file,
  clipName = 'Idle',
  timeScale = 1,
  morphWeights,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  timeOffsetSec = 0,
}) => {
  const { scene, animations } = useGLTF(staticFile(file));
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const clonedScene = useMemo(() => {
    const clone = SkeletonUtils.clone(scene);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  const mixer = useMemo(() => new THREE.AnimationMixer(clonedScene), [clonedScene]);

  const activeClip = useMemo(() => {
    if (!animations || animations.length === 0) return null;
    return animations.find((a) => a.name === clipName) ?? animations[0];
  }, [animations, clipName]);

  useLayoutEffect(() => {
    if (!activeClip) return;
    mixer.stopAllAction();
    const action = mixer.clipAction(activeClip);
    action.reset();
    action.play();
    const targetTime = Math.max(0, (frame / fps) * timeScale + timeOffsetSec);
    mixer.setTime(targetTime);

    // Apply morph targets (facial expressions) deterministically
    if (morphWeights) {
      clonedScene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
          Object.entries(morphWeights).forEach(([key, weight]) => {
            const idx = mesh.morphTargetDictionary?.[key];
            if (idx !== undefined && mesh.morphTargetInfluences) {
              mesh.morphTargetInfluences[idx] = weight;
            }
          });
        }
      });
    }
  }, [mixer, activeClip, frame, fps, timeScale, timeOffsetSec, morphWeights, clonedScene]);

  return (
    <primitive
      object={clonedScene}
      position={position}
      rotation={rotation}
      scale={scale}
    />
  );
};
