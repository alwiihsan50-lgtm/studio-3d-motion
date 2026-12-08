import React, { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { staticFile } from 'remotion';
import * as THREE from 'three';

interface GlbAssetProps {
  /** Path relative to public/, e.g. "models/duck-sample.glb" */
  file: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
}

/**
 * Reusable GLB/GLTF loader ready for Remotion + R3F.
 * Clones scene safely so multiple instances can coexist cleanly.
 */
export const GlbAsset: React.FC<GlbAssetProps> = ({
  file,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  castShadow = true,
  receiveShadow = true,
}) => {
  const { scene } = useGLTF(staticFile(file));

  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = castShadow;
        obj.receiveShadow = receiveShadow;
      }
    });
    return copy;
  }, [scene, castShadow, receiveShadow]);

  return <primitive object={cloned} position={position} rotation={rotation} scale={scale} />;
};
