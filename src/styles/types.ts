export type StylePresetId = 'clean-clay' | 'dark-glass' | 'isometric-diorama' | 'comic-toon';

export type CameraMotionMode = 'orbit' | 'dolly-in' | 'crane-up' | 'isometric-float';

export interface StyleLighting {
  ambientIntensity: number;
  ambientColor: string;
  keyColor: string;
  keyIntensity: number;
  keyPosition: [number, number, number];
  fillColor: string;
  fillIntensity: number;
  fillPosition: [number, number, number];
  rimColor: string;
  rimIntensity: number;
  rimPosition: [number, number, number];
  hemisphereSky: string;
  hemisphereGround: string;
  hemisphereIntensity: number;
}

export interface StyleMaterials {
  primary: string;
  secondary: string;
  accent: string;
  neutral: string;
  stageBase: string;
  stageTop: string;
  roughness: number;
  metalness: number;
  emissiveColor?: string;
  emissiveIntensity?: number;
  useGlassAccent?: boolean;
  matcapFile?: string;
}

export interface StyleTypography {
  fontFamily: 'Plus Jakarta Sans' | 'Space Grotesk' | 'Outfit';
  headlineColor: string;
  subtextColor: string;
  badgeBg: string;
  badgeText: string;
  captionBg: string;
  captionText: string;
  captionHighlight: string;
}

export interface StylePreset {
  id: StylePresetId;
  label: string;
  tagline: string;
  backgroundGradient: string;
  canvasBg: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  showFloorGrid: boolean;
  gridColor?: string;
  enableBloom: boolean;
  bloomIntensity?: number;
  defaultCameraMode: CameraMotionMode;
  cameraFov: number;
  cameraBasePos: [number, number, number];
  cameraTarget: [number, number, number];
  lighting: StyleLighting;
  materials: StyleMaterials;
  typography: StyleTypography;
}
