import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { getFontFamilyCss } from '../../styles/fonts';

export interface ComicShotHUD {
  startFrame: number;
  endFrame: number;
  speakerName: string;
  speakerColor: string;
  dialogue: string;
  isThought?: boolean;
  comicStamp?: string;
}

interface ComicDialogueHUDProps {
  episodeBadge: string;
  episodeTitle: string;
  activeShot: ComicShotHUD;
}

/**
 * Bold Comic Toon 3D HUD:
 * - Thick black comic borders & hard drop-shadows
 * - Distinct Thought Bubble (dashed border + cloud dots) for panic inner-monologue VO
 * - Punchy Comic Onomatopoeia stamp ("WOY!!", "PANIK!", "KRIK... KRIK...")
 */
export const ComicDialogueHUD: React.FC<ComicDialogueHUDProps> = ({
  episodeBadge,
  episodeTitle,
  activeShot,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const fontFamily = getFontFamilyCss('Outfit');
  const s = width / 1080;

  const shotFrame = Math.max(0, frame - activeShot.startFrame);
  const pop = spring({ frame: shotFrame, fps, config: { damping: 12, stiffness: 180 } });
  const boxY = interpolate(pop, [0, 1], [30 * s, 0]);

  const words = activeShot.dialogue.split(' ');
  const shotLen = Math.max(1, activeShot.endFrame - activeShot.startFrame);
  const wordIdx = Math.min(
    words.length - 1,
    Math.floor((shotFrame / shotLen) * words.length),
  );

  const isThought = Boolean(activeShot.isThought);

  return (
    <AbsoluteFill
      style={{
        fontFamily,
        pointerEvents: 'none',
        padding: `${Math.round(96 * s)}px ${Math.round(58 * s)}px ${Math.round(180 * s)}px ${Math.round(58 * s)}px`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Top Comic Title Banner */}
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
            backgroundColor: '#EF4444',
            color: '#FFFFFF',
            padding: `${Math.round(7 * s)}px ${Math.round(22 * s)}px`,
            borderRadius: Math.round(12 * s),
            border: `${Math.max(2, Math.round(3.5 * s))}px solid #0F172A`,
            boxShadow: `${Math.round(5 * s)}px ${Math.round(5 * s)}px 0px #0F172A`,
            fontSize: Math.round(22 * s),
            fontWeight: 800,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            transform: 'rotate(-1.5deg)',
          }}
        >
          {episodeBadge}
        </div>
        <div
          style={{
            color: '#0F172A',
            fontSize: Math.round(48 * s),
            fontWeight: 900,
            letterSpacing: '-0.02em',
            textShadow: `${Math.round(3 * s)}px ${Math.round(3 * s)}px 0px #FFFFFF`,
          }}
        >
          {episodeTitle}
        </div>

        {/* Optional Comic Pop-Up Stamp */}
        {activeShot.comicStamp && (
          <div
            style={{
              marginTop: Math.round(8 * s),
              backgroundColor: '#FACC15',
              color: '#0F172A',
              padding: `${Math.round(8 * s)}px ${Math.round(24 * s)}px`,
              borderRadius: Math.round(14 * s),
              border: `${Math.max(2, Math.round(4 * s))}px solid #0F172A`,
              boxShadow: `${Math.round(6 * s)}px ${Math.round(6 * s)}px 0px #0F172A`,
              fontSize: Math.round(34 * s),
              fontWeight: 900,
              letterSpacing: '0.04em',
              transform: `scale(${pop}) rotate(3deg)`,
            }}
          >
            {activeShot.comicStamp}
          </div>
        )}
      </div>

      {/* Bottom Comic Speech / Thought Bubble */}
      <div
        style={{
          transform: `translateY(${boxY}px) scale(${0.92 + pop * 0.08})`,
          opacity: Math.min(1, pop * 1.4),
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: Math.round(10 * s),
        }}
      >
        {/* Speaker Tag */}
        <div
          style={{
            backgroundColor: isThought ? '#0F172A' : activeShot.speakerColor,
            color: isThought ? '#FDE047' : '#FFFFFF',
            padding: `${Math.round(9 * s)}px ${Math.round(24 * s)}px`,
            borderRadius: Math.round(14 * s),
            border: `${Math.max(2, Math.round(3.5 * s))}px solid #0F172A`,
            boxShadow: `${Math.round(5 * s)}px ${Math.round(5 * s)}px 0px #0F172A`,
            fontSize: Math.round(25 * s),
            fontWeight: 900,
            transform: 'rotate(-1.5deg)',
          }}
        >
          {isThought ? `💭 DALAM HATI · ${activeShot.speakerName}` : activeShot.speakerName}
        </div>

        {/* Speech or Thought Bubble Box */}
        <div
          style={{
            width: '100%',
            backgroundColor: isThought ? '#E0F2FE' : '#FFFFFF',
            padding: `${Math.round(22 * s)}px ${Math.round(28 * s)}px`,
            borderRadius: isThought ? Math.round(36 * s) : Math.round(22 * s),
            border: `${Math.max(3, Math.round(4.5 * s))}px ${isThought ? 'dashed' : 'solid'} #0F172A`,
            boxShadow: `${Math.round(9 * s)}px ${Math.round(9 * s)}px 0px #0F172A`,
            display: 'flex',
            flexWrap: 'wrap',
            gap: `${Math.round(6 * s)}px ${Math.round(11 * s)}px`,
            boxSizing: 'border-box',
          }}
        >
          {words.map((word, idx) => {
            const isCurrent = idx === wordIdx;
            return (
              <span
                key={idx}
                style={{
                  fontSize: Math.round(37 * s),
                  fontWeight: 900,
                  lineHeight: 1.22,
                  color: isCurrent ? '#EF4444' : '#0F172A',
                  backgroundColor: isCurrent ? '#FEF08A' : 'transparent',
                  padding: isCurrent ? `0 ${Math.round(6 * s)}px` : '0',
                  borderRadius: Math.round(8 * s),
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
