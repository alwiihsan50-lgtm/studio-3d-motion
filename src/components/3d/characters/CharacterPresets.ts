import { StylizedCharacterConfig } from './StylizedCharacter';

/** Ready-to-use storytelling cast — tinggal panggil CAST.RAKA, CAST.NADA, dll */
export const CAST: Record<'RAKA' | 'NADA' | 'BIMA', StylizedCharacterConfig> = {
  RAKA: {
    id: 'raka',
    name: 'Raka',
    skinColor: '#F6C7A3',
    outfitColor: '#4F46E5',
    accentColor: '#F59E0B',
    hairColor: '#1E293B',
    accessory: 'hair-tuft',
    hasGlasses: true,
  },
  NADA: {
    id: 'nada',
    name: 'Nada',
    skinColor: '#F8D1B4',
    outfitColor: '#EC4899',
    accentColor: '#38BDF8',
    hairColor: '#312E81',
    accessory: 'beanie',
    hasGlasses: false,
  },
  BIMA: {
    id: 'bima',
    name: 'Bima',
    skinColor: '#E5AE86',
    outfitColor: '#10B981',
    accentColor: '#F97316',
    hairColor: '#0F172A',
    accessory: 'cap',
    hasGlasses: false,
  },
};
