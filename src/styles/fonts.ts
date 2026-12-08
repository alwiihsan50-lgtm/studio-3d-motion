import { loadFont as loadPlusJakarta } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadSpaceGrotesk } from '@remotion/google-fonts/SpaceGrotesk';
import { loadFont as loadOutfit } from '@remotion/google-fonts/Outfit';
import { StyleTypography } from './types';

const plusJakarta = loadPlusJakarta('normal', {
  weights: ['500', '600', '700', '800'],
  subsets: ['latin'],
});
const spaceGrotesk = loadSpaceGrotesk('normal', {
  weights: ['500', '600', '700'],
  subsets: ['latin'],
});
const outfit = loadOutfit('normal', {
  weights: ['500', '600', '700', '800'],
  subsets: ['latin'],
});

export const getFontFamilyCss = (name: StyleTypography['fontFamily']): string => {
  switch (name) {
    case 'Plus Jakarta Sans':
      return plusJakarta.fontFamily;
    case 'Space Grotesk':
      return spaceGrotesk.fontFamily;
    case 'Outfit':
      return outfit.fontFamily;
  }
};
