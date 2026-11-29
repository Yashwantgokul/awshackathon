/**
 * EduCloud design tokens.
 * One visual language for every screen: Plus Jakarta Sans, ink + charcoal
 * surfaces, orange / lavender accents and generous 24–38px radii.
 */

export const colors = {
  ink: '#1E1E22',
  charcoal: '#222226',
  graphite: '#2B2C31',
  night: '#0D0D0F',
  slate: '#34343A',
  muted: '#5F5E66',
  subtle: '#9C9CA4',
  hairline: '#DCDAD6',
  white: '#FFFFFF',
  canvas: '#FFFFFF',
  surface: '#F3F3F2',
  surfaceAlt: '#ECEBE8',

  orange: '#F29A5C',
  orangeDeep: '#C8693A',
  orangeSoft: '#F8B98C',
  peach: '#FBEADC',
  peachLine: '#F2C29E',
  cream: '#F8F3EF',

  violet: '#7F7BDE',
  violetDeep: '#6C67CF',
  lavender: '#8C86E3',
  lilac: '#A9A4EE',
  lilacSoft: '#EDECFA',
  lilacLine: '#C9C6F5',
  indigoInk: '#2D2A6E',

  yellow: '#F7C94E',
  yellowSoft: '#FDF0C7',
  green: '#2F8A5B',
  greenSoft: '#E8F2EC',
  red: '#C2463A',
  redSoft: '#FCE6E1',
  alert: '#F0645A',
} as const;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const radii = {
  sm: 10,
  md: 18,
  lg: 24,
  xl: 30,
  xxl: 38,
  pill: 999,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  gutter: 18,
} as const;

/** Height of the bottom tab bar, not counting the phone's bottom safe area. */
export const TAB_BAR_HEIGHT = 64;

export type Tone = 'violet' | 'orange' | 'charcoal' | 'yellow' | 'green' | 'lilac';

/** Card colourways used by courses, quick actions and highlights. */
export const tones: Record<
  Tone,
  { bg: string; fg: string; sub: string; accent: string; line: string; chip: string }
> = {
  violet: {
    bg: colors.violet,
    fg: colors.white,
    sub: '#EFEEFF',
    accent: '#FFB86B',
    line: '#9C98E8',
    chip: colors.charcoal,
  },
  orange: {
    bg: colors.orange,
    fg: colors.ink,
    sub: '#4A2A16',
    accent: colors.charcoal,
    line: '#F7B88C',
    chip: colors.charcoal,
  },
  charcoal: {
    bg: colors.charcoal,
    fg: colors.white,
    sub: '#B9B8C0',
    accent: colors.orange,
    line: '#3A3A40',
    chip: colors.slate,
  },
  yellow: {
    bg: colors.yellow,
    fg: colors.ink,
    sub: '#5B4614',
    accent: colors.charcoal,
    line: '#FADB86',
    chip: colors.charcoal,
  },
  green: {
    bg: '#BFE3CF',
    fg: colors.ink,
    sub: '#2B4D3A',
    accent: colors.green,
    line: '#D5EEDF',
    chip: colors.charcoal,
  },
  lilac: {
    bg: colors.lilac,
    fg: colors.ink,
    sub: colors.indigoInk,
    accent: colors.indigoInk,
    line: '#BDB9F3',
    chip: colors.charcoal,
  },
};
