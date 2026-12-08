import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { StylePreset } from '../../styles/types';
import { getFontFamilyCss } from '../../styles/fonts';

interface ExplainerHUDProps {
  preset: StylePreset;
  badge: string;
  headline: string;
  subheadline: string;
  metricLabel: string;
  metricValue: string;
  captionWords: string[];
  showSafeZone?: boolean;
}

export const ExplainerHUD: React.FC<ExplainerHUDProps> = ({
  preset,
  badge,
  headline,
  subheadline,
  metricLabel,
  metricValue,
  captionWords,
  showSafeZone = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fontFamily = getFontFamilyCss(preset.typography.fontFamily);

  const headerEnter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const headerY = interpolate(headerEnter, [0, 1], [-36, 0]);

  const cardEnter = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 15, stiffness: 110 },
  });
  const cardY = interpolate(cardEnter, [0, 1], [28, 0]);

  // Karaoke highlight index driven deterministically by frame
  const activeWordIdx = Math.floor(frame / 10) % Math.max(1, captionWords.length);

  return (
    <AbsoluteFill
      style={{
        fontFamily,
        pointerEvents: 'none',
        padding: '130px 72px 240px 72px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Top Hook Header (inside 9:16 top safe zone) */}
      <div
        style={{
          transform: `translateY(${headerY}px)`,
          opacity: headerEnter,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 18,
        }}
      >
        <div
          style={{
            backgroundColor: preset.typography.badgeBg,
            color: preset.typography.badgeText,
            padding: '10px 24px',
            borderRadius: 999,
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            border:
              preset.id === 'dark-glass'
                ? '1px solid rgba(56, 189, 248, 0.35)'
                : '1px solid rgba(15, 23, 42, 0.08)',
          }}
        >
          {badge}
        </div>
        <div
          style={{
            color: preset.typography.headlineColor,
            fontSize: 66,
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: '-0.025em',
            maxWidth: 900,
          }}
        >
          {headline}
        </div>
        <div
          style={{
            color: preset.typography.subtextColor,
            fontSize: 30,
            fontWeight: 500,
            lineHeight: 1.35,
            maxWidth: 780,
          }}
        >
          {subheadline}
        </div>
      </div>

      {/* Bottom Metric Callout + Dynamic Shorts Caption */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
          transform: `translateY(${cardY}px)`,
          opacity: cardEnter,
        }}
      >
        {/* Metric Callout Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            padding: '18px 34px',
            borderRadius: 24,
            backgroundColor:
              preset.id === 'dark-glass'
                ? 'rgba(15, 23, 42, 0.72)'
                : 'rgba(255, 255, 255, 0.78)',
            border:
              preset.id === 'dark-glass'
                ? '1px solid rgba(56, 189, 248, 0.35)'
                : '1px solid rgba(15, 23, 42, 0.08)',
            boxShadow: '0 14px 40px rgba(15, 23, 42, 0.12)',
          }}
        >
          <span
            style={{
              fontSize: 44,
              fontWeight: 800,
              color: preset.materials.primary,
            }}
          >
            {metricValue}
          </span>
          <span
            style={{
              fontSize: 26,
              fontWeight: 600,
              color: preset.typography.headlineColor,
            }}
          >
            {metricLabel}
          </span>
        </div>

        {/* Karaoke Caption Bar */}
        <div
          style={{
            backgroundColor: preset.typography.captionBg,
            padding: '20px 34px',
            borderRadius: 22,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '10px 14px',
            maxWidth: 880,
            boxShadow: '0 18px 42px rgba(0, 0, 0, 0.25)',
          }}
        >
          {captionWords.map((word, idx) => {
            const isActive = idx === activeWordIdx;
            return (
              <span
                key={idx}
                style={{
                  fontSize: 38,
                  fontWeight: 800,
                  color: isActive
                    ? preset.typography.captionHighlight
                    : preset.typography.captionText,
                  transform: isActive ? 'scale(1.08)' : 'scale(1)',
                  display: 'inline-block',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      </div>

      {/* Optional TikTok/Reels/Shorts 9:16 Safe Zone Guide */}
      {showSafeZone && (
        <AbsoluteFill
          style={{
            borderTop: '120px solid rgba(239, 68, 68, 0.16)',
            borderBottom: '260px solid rgba(239, 68, 68, 0.16)',
            borderRight: '120px solid rgba(239, 68, 68, 0.12)',
            borderLeft: '48px solid rgba(239, 68, 68, 0.12)',
            boxSizing: 'border-box',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
