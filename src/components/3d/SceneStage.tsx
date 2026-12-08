import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { CameraMotionMode, StylePreset } from '../../styles/types';
import { CameraRig } from './CameraRig';

interface SceneStageProps {
  preset: StylePreset;
  cameraMode?: CameraMotionMode;
  /** Disable default CameraRig when using a custom multi-shot ShotCameraRig */
  useCustomCamera?: boolean;
  disablePostprocessing?: boolean;
  children: React.ReactNode;
}

export const SceneStage: React.FC<SceneStageProps> = ({
  preset,
  cameraMode,
  useCustomCamera = false,
  disablePostprocessing = false,
  children,
}) => {
  const { width, height } = useVideoConfig();
  const activeCameraMode = cameraMode ?? preset.defaultCameraMode;
  const { lighting } = preset;

  return (
    <AbsoluteFill style={{ background: preset.backgroundGradient }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        dpr={1}
        camera={{
          fov: preset.cameraFov,
          position: preset.cameraBasePos,
          near: 0.1,
          far: 100,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ width, height }}
      >
        {!useCustomCamera && (
          <CameraRig
            mode={activeCameraMode}
            basePosition={preset.cameraBasePos}
            target={preset.cameraTarget}
          />
        )}

        {/* Procedural Studio IBL Environment — 100% offline, zero CDN dependency */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={preset.id === 'dark-glass' ? 2.5 : 1.6}
            color={lighting.keyColor}
            position={[4, 6, 4]}
            scale={[6, 6, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={preset.id === 'dark-glass' ? 2.0 : 0.9}
            color={lighting.fillColor}
            position={[-5, 3, 2]}
            scale={4}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            color={lighting.rimColor}
            position={[0, 5, -6]}
            scale={[8, 2.5, 1]}
            target={[0, 0, 0]}
          />
        </Environment>

        {/* 3-Point Studio Lighting Rig */}
        <ambientLight intensity={lighting.ambientIntensity} color={lighting.ambientColor} />
        <hemisphereLight
          args={[lighting.hemisphereSky, lighting.hemisphereGround, lighting.hemisphereIntensity]}
        />
        <directionalLight
          position={lighting.keyPosition}
          intensity={lighting.keyIntensity}
          color={lighting.keyColor}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <directionalLight
          position={lighting.fillPosition}
          intensity={lighting.fillIntensity}
          color={lighting.fillColor}
        />
        <pointLight
          position={lighting.rimPosition}
          intensity={lighting.rimIntensity * 12}
          color={lighting.rimColor}
          distance={20}
          decay={2}
        />

        {/* Optional subtle floor grid for tech/dark-glass style */}
        {preset.showFloorGrid && (
          <gridHelper
            args={[18, 24, preset.materials.primary, preset.gridColor ?? '#1E293B']}
            position={[0, -1.65, 0]}
          />
        )}

        {/* Soft grounding contact shadows */}
        <ContactShadows
          position={[0, -1.58, 0]}
          opacity={preset.id === 'dark-glass' ? 0.55 : 0.32}
          scale={11}
          blur={2.4}
          far={4.5}
          frames={1}
          resolution={256}
        />

        {children}

        {/* Cinematic Postprocessing for Dark Glass preset */}
        {preset.enableBloom && !disablePostprocessing && (
          <EffectComposer multisampling={0}>
            <Bloom
              mipmapBlur
              luminanceThreshold={0.75}
              intensity={preset.bloomIntensity ?? 0.85}
            />
            <Vignette eskil={false} offset={0.22} darkness={0.55} />
          </EffectComposer>
        )}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
