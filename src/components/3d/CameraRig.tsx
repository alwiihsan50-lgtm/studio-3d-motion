import React, { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraMotionMode } from '../../styles/types';

interface CameraRigProps {
  mode: CameraMotionMode;
  basePosition: [number, number, number];
  target: [number, number, number];
}

/**
 * 100% deterministic camera controller driven strictly by Remotion's useCurrentFrame().
 * Never uses useFrame() to avoid flickering during parallel frame rendering.
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  mode,
  basePosition,
  target,
}) => {
  const { camera } = useThree();
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));

  useLayoutEffect(() => {
    const [bx, by, bz] = basePosition;
    let x = bx;
    let y = by;
    let z = bz;

    if (mode === 'orbit') {
      const radius = Math.hypot(bx, bz);
      const baseAngle = Math.atan2(bx, bz);
      const angle = baseAngle + interpolate(progress, [0, 1], [-0.28, 0.32]);
      x = Math.sin(angle) * radius;
      z = Math.cos(angle) * radius;
      y = by + Math.sin(progress * Math.PI * 2) * 0.25;
    } else if (mode === 'dolly-in') {
      const zoomScale = interpolate(progress, [0, 1], [1.12, 0.88]);
      const sway = Math.sin(progress * Math.PI * 2) * 0.55;
      x = bx + sway;
      y = by + interpolate(progress, [0, 1], [0.3, -0.1]);
      z = bz * zoomScale;
    } else if (mode === 'crane-up') {
      x = bx + interpolate(progress, [0, 1], [-0.4, 0.4]);
      y = by + interpolate(progress, [0, 1], [-0.6, 0.9]);
      z = bz;
    } else if (mode === 'isometric-float') {
      const radius = Math.hypot(bx, bz);
      const baseAngle = Math.atan2(bx, bz);
      const angle = baseAngle + interpolate(progress, [0, 1], [-0.14, 0.16]);
      x = Math.sin(angle) * radius;
      z = Math.cos(angle) * radius;
      y = by + Math.sin(progress * Math.PI * 2) * 0.22;
    }

    camera.position.set(x, y, z);
    camera.lookAt(target[0], target[1], target[2]);
    camera.updateProjectionMatrix();
  }, [camera, mode, basePosition, target, progress]);

  return null;
};
