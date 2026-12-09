import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { z } from 'zod';
import { getStylePreset } from '../styles/presets';
import { StylePresetId } from '../styles/types';
import { SceneStage } from '../components/3d/SceneStage';
import {
  AmbientParticles3D,
  CoreAtom3D,
  DataBars3D,
  FloatingCards3D,
  StagePlinth,
} from '../components/3d/assets/ProceduralKit';
import { ExplainerHUD } from '../components/overlay/ExplainerHUD';

export const styleShowcaseSchema = z.object({
  styleId: z.enum(['clean-clay', 'dark-glass', 'isometric-diorama']),
  showSafeZone: z.boolean().default(false),
});

export type StyleShowcaseProps = z.infer<typeof styleShowcaseSchema>;

const SHOWCASE_COPY: Record<
  StylePresetId,
  {
    badge: string;
    headline: string;
    subheadline: string;
    metricValue: string;
    metricLabel: string;
    captionWords: string[];
  }
> = {
  'clean-clay': {
    badge: 'Style 01 · Clean Clay Studio',
    headline: 'Kenapa Energi Naik 3× Lebih Cepat?',
    subheadline: 'Visual explainer matte 3D dengan pencahayaan studio lembut',
    metricValue: '+310%',
    metricLabel: 'Retensi Visual Penonton',
    captionWords: ['Pola', '3D', 'bersih', 'bikin', 'penjelasan', 'langsung', 'nempel!'],
  },
  'dark-glass': {
    badge: 'Style 02 · Dark Glass Tech',
    headline: 'Cara Kerja AI Neural Core Modern',
    subheadline: 'Obsidian glass, neon cyan & violet rim light untuk topik teknologi',
    metricValue: '0.02 ms',
    metricLabel: 'Latensi Inferensi Inti',
    captionWords: ['Efek', 'kaca', 'dan', 'glow', 'neon', 'bikin', 'konten', 'futuristik!'],
  },
  'isometric-diorama': {
    badge: 'Style 03 · Isometric Diorama',
    headline: 'Ekosistem Kota Mini Dalam 1 Layar',
    subheadline: 'Sudut kamera isometrik penuh detail untuk storytelling & proses',
    metricValue: '4 Modul',
    metricLabel: 'Tersinkronisasi Otomatis',
    captionWords: ['Dunia', 'mini', 'isometrik', 'cocok', 'untuk', 'cerita', 'bertahap!'],
  },
  'comic-toon': {
    badge: 'Style 04 · Comic Toon 3D',
    headline: 'Sketsa Komedi 3D Warna Pop!',
    subheadline: 'Border komik tegas, thought bubble, dan ekspresi kartun dinamis',
    metricValue: '100%',
    metricLabel: 'Vibe Kartun Komedi',
    captionWords: ['Style', 'komik', 'pop', 'bikin', 'cerita', 'makin', 'kocak!'],
  },
};

export const StyleShowcase: React.FC<StyleShowcaseProps> = ({
  styleId,
  showSafeZone = false,
}) => {
  const preset = getStylePreset(styleId);
  const copy = SHOWCASE_COPY[styleId];

  return (
    <AbsoluteFill>
      <SceneStage preset={preset}>
        <Sequence layout="none">
          <StagePlinth preset={preset} />
          <AmbientParticles3D preset={preset} count={26} seed={styleId.length * 17} />

          {styleId === 'clean-clay' && (
            <>
              <DataBars3D preset={preset} position={[0, -1.12, 0]} scale={0.95} />
            </>
          )}

          {styleId === 'dark-glass' && (
            <>
              <CoreAtom3D preset={preset} position={[0, 0.1, 0]} scale={0.86} />
            </>
          )}

          {styleId === 'isometric-diorama' && (
            <>
              <FloatingCards3D preset={preset} position={[0, -0.45, 0]} scale={0.92} />
            </>
          )}
        </Sequence>
      </SceneStage>

      <ExplainerHUD
        preset={preset}
        badge={copy.badge}
        headline={copy.headline}
        subheadline={copy.subheadline}
        metricValue={copy.metricValue}
        metricLabel={copy.metricLabel}
        captionWords={copy.captionWords}
        showSafeZone={showSafeZone}
      />
    </AbsoluteFill>
  );
};
