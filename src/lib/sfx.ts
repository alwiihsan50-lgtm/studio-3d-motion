import { staticFile } from 'remotion';

/** Curated local CC0 Sound Effects ready for Remotion <Audio src={SFX.WHOOSH} /> */
export const SFX = {
  WHOOSH: staticFile('sfx/whoosh.wav'),
  DING: staticFile('sfx/ding.wav'),
  SPARKLE: staticFile('sfx/sparkle.wav'),
  TECH_BEEP: staticFile('sfx/tech-beep.ogg'),
  UI_CLICK: staticFile('sfx/ui-click.ogg'),
  TRANSITION_SCI: staticFile('sfx/transition-sci.ogg'),
} as const;
