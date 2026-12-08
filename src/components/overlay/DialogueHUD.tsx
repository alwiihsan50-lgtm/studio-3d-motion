import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { StylePreset } from '../../styles/types';
import { getFontFamilyCss } from '../../styles/fonts';
import { StoryShot } from '../3d/StoryDirector';

interface DialogueHUDProps {
  preset: StylePreset;
  episodeBadge: string;
  episodeTitle: string;
  activeShot: StoryShot;
}

export const DialogueHUD: React.FC<DialogueHUDProps> = ({
  preset,
  episodeBadge,
  episodeTitle,
  activeShot,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const fontFamily = getFontFamilyCss(preset.typography.fontFamily);

  // Auto-scale typography & spacing proportionally for 720p, 1080p, or 4K
  const s = width / 1080;

  const shotFrame = Math.max(0, frame - activeShot.startFrame);
  const boxEnter = spring({
    frame: shotFrame,
    fps,
    config: { damping: 16, stiffness: 140 },
  });
  const boxY = interpolate(boxEnter, [0, 1], [22 * s, 0]);

  const words = activeShot.dialogue.split(' ');
  const shotLen = Math.max(1, activeShot.endFrame - activeShot.startFrame);
  const wordIdx = Math.min(
    words.length - 1,
    Math.floor((shotFrame / shotLen) * words.length),
  );

  return (
    <AbsoluteFill
      style={{
        fontFamily,
        pointerEvents: 'none',
        padding: `${Math.round(110 * s)}px ${Math.round(64 * s)}px ${Math.round(210 * s)}px ${Math.round(64 * s)}px`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Minimalist Top Episode Header */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: Math.round(10 * s),
          textAlign: 'center',
        }}
      >
        <div
          style={{
            backgroundColor: preset.typography.badgeBg,
            color: preset.typography.badgeText,
            padding: `${Math.round(8 * s)}px ${Math.round(22 * s)}px`,
            borderRadius: 999,
            fontSize: Math.round(22 * s),
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          {episodeBadge}
        </div>
        <div
          style={{
            color: preset.typography.headlineColor,
            fontSize: Math.round(44 * s),
            fontWeight: 800,
            letterSpacing: '-0.02em',
          }}
        >
          {episodeTitle}
        </div>
      </div>

      {/* Bottom Cinematic Dialogue Box with Speaker Tag */}
      <div
        style={{
          transform: `translateY(${boxY}px)`,
          opacity: boxEnter,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: Math.round(12 * s),
        }}
      >
        <div
          style={{
            backgroundColor: activeShot.speakerColor,
            color: '#FFFFFF',
            padding: `${Math.round(10 * s)}px ${Math.round(26 * s)}px`,
            borderRadius: Math.round(16 * s),
            fontSize: Math.round(26 * s),
            fontWeight: 800,
            letterSpacing: '0.03em',
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
          }}
        >
          {activeShot.speakerName}
        </div>

        <div
          style={{
            width: '100%',
            backgroundColor: preset.typography.captionBg,
            padding: `${Math.round(24 * s)}px ${Math.round(32 * s)}px`,
            borderRadius: Math.round(24 * s),
            display: 'flex',
            flexWrap: 'wrap',
            gap: `${Math.round(8 * s)}px ${Math.round(13 * s)}px`,
            boxShadow: '0 18px 44px rgba(0,0,0,0.28)',
            borderLeft: `${Math.round(8 * s)}px solid ${activeShot.speakerColor}`,
            boxSizing: 'border-box',
          }}
        >
          {words.map((word, idx) => {
            const isCurrent = idx === wordIdx;
            const isPast = idx < wordIdx;
            return (
              <span
                key={idx}
                style={{
                  fontSize: Math.round(38 * s),
                  fontWeight: 800,
                  lineHeight: 1.25,
                  color: isCurrent
                    ? preset.typography.captionHighlight
                    : isPast
                      ? preset.typography.captionText
                      : 'rgba(248, 250, 252, 0.72)',
                  transform: isCurrent ? 'scale(1.06)' : 'scale(1)',
                  display: 'inline-block',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
