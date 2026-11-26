import * as lorelei from '@dicebear/lorelei';
import * as micah from '@dicebear/micah';
import * as notionists from '@dicebear/notionists';

export type AvatarStyleId = 'micah' | 'lorelei' | 'notionists';

export interface PartDef {
  key: string;
  label: string;
  /** Optional parts get a "None" choice, driven by DiceBear's `<key>Probability`. */
  optional?: boolean;
}

export interface ColorDef {
  key: string;
  label: string;
  palette: string[];
}

export interface AvatarStyleDef {
  id: AvatarStyleId;
  label: string;
  // DiceBear style modules share this shape; typed loosely to avoid deep generics.
  module: Parameters<typeof import('@dicebear/core').createAvatar>[0];
  parts: PartDef[];
  colors: ColorDef[];
}

const SKIN = ['f9c9b6', 'edb98a', 'd08b5b', 'c98e63', 'ac6651', '8d5524', '77311d'];
const HAIR = ['000000', '2c1b18', '4a312c', '77311d', 'ac6651', 'f4d150', '9287ff', 'fc909f', '6bd9e9', 'ffffff'];
const BRIGHT = ['ffffff', '000000', 'f4d150', 'fc909f', '9287ff', '6bd9e9', 'f29a5c', '7f7bde', '2f8a5b', 'e0ddff'];

/** Read the variant list for a part straight from the style's schema. */
export function variantsOf(style: AvatarStyleDef, key: string): string[] {
  const schema = style.module.schema as { properties?: Record<string, { items?: { enum?: string[] } }> };
  return schema.properties?.[key]?.items?.enum ?? [];
}

export const avatarStyles: Record<AvatarStyleId, AvatarStyleDef> = {
  micah: {
    id: 'micah',
    label: 'Pop',
    module: micah,
    parts: [
      { key: 'hair', label: 'Hair' },
      { key: 'eyes', label: 'Eyes' },
      { key: 'eyebrows', label: 'Brows' },
      { key: 'mouth', label: 'Mouth' },
      { key: 'nose', label: 'Nose' },
      { key: 'ears', label: 'Ears' },
      { key: 'shirt', label: 'Shirt' },
      { key: 'glasses', label: 'Glasses', optional: true },
      { key: 'earrings', label: 'Earrings', optional: true },
      { key: 'facialHair', label: 'Beard', optional: true },
    ],
    colors: [
      { key: 'baseColor', label: 'Skin', palette: SKIN },
      { key: 'hairColor', label: 'Hair', palette: HAIR },
      { key: 'shirtColor', label: 'Shirt', palette: BRIGHT },
      { key: 'glassesColor', label: 'Glasses', palette: BRIGHT },
      { key: 'earringColor', label: 'Earrings', palette: BRIGHT },
    ],
  },
  lorelei: {
    id: 'lorelei',
    label: 'Sketch',
    module: lorelei,
    parts: [
      { key: 'hair', label: 'Hair' },
      { key: 'eyes', label: 'Eyes' },
      { key: 'eyebrows', label: 'Brows' },
      { key: 'mouth', label: 'Mouth' },
      { key: 'nose', label: 'Nose' },
      { key: 'head', label: 'Face' },
      { key: 'glasses', label: 'Glasses', optional: true },
      { key: 'earrings', label: 'Earrings', optional: true },
      { key: 'beard', label: 'Beard', optional: true },
      { key: 'freckles', label: 'Freckles', optional: true },
      { key: 'hairAccessories', label: 'Flowers', optional: true },
    ],
    colors: [
      { key: 'skinColor', label: 'Skin', palette: SKIN },
      { key: 'hairColor', label: 'Hair', palette: HAIR },
      { key: 'glassesColor', label: 'Glasses', palette: BRIGHT },
    ],
  },
  notionists: {
    id: 'notionists',
    label: 'Doodle',
    module: notionists,
    parts: [
      { key: 'hair', label: 'Hair' },
      { key: 'eyes', label: 'Eyes' },
      { key: 'brows', label: 'Brows' },
      { key: 'lips', label: 'Mouth' },
      { key: 'nose', label: 'Nose' },
      { key: 'body', label: 'Outfit' },
      { key: 'glasses', label: 'Glasses', optional: true },
      { key: 'beard', label: 'Beard', optional: true },
      { key: 'gesture', label: 'Pose', optional: true },
      { key: 'bodyIcon', label: 'Badge', optional: true },
    ],
    colors: [],
  },
};

export const styleOrder: AvatarStyleId[] = ['micah', 'lorelei', 'notionists'];

/** Background swatches drawn from the EduCloud palette. */
export const backgroundSwatches = [
  'c9c6f5',
  'a9a4ee',
  'f8b98c',
  'fbeadc',
  'bfe3cf',
  'f7c94e',
  'fdf0c7',
  'edecfa',
  'f3f3f2',
  '222226',
];
