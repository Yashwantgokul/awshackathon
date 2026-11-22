import { memo } from 'react';
import Svg, { Rect } from 'react-native-svg';

/*
 * Original pixel-art badges. Each sprite is a grid of characters:
 * '.' is transparent and every other character maps to a palette colour.
 */
const sprites = {
  gem: {
    rows: [
      '...kkkkkk...',
      '..kaaabbbk..',
      '.kaaabbbbck.',
      'kkkkkkkkkkkk',
      'kaaabbbbccck',
      '.kaabbbbcck.',
      '..kabbbbck..',
      '...kabbck...',
      '....kbck....',
      '.....kk.....',
    ],
    palette: { k: '#1E1E22', a: '#FFB3C4', b: '#F0645A', c: '#B3322B' },
  },
  folder: {
    rows: [
      '.kkkkk......',
      'kaaaaakkkkk.',
      'kaaaaaaaaaak',
      'kbbbbbbbbbbk',
      'kbbbbbbbbbbk',
      'kbbaabbbbbbk',
      'kbbbbbbbbbbk',
      'kcccccccccck',
      '.kkkkkkkkkk.',
    ],
    palette: { k: '#1E1E22', a: '#FFE9A8', b: '#F7C94E', c: '#C9962A' },
  },
  terminal: {
    rows: [
      'kkkkkkkkkkkk',
      'kbbbbbbbbbbk',
      'kbabbbbbbbbk',
      'kbbabbbbbbbk',
      'kbabbbbbbbbk',
      'kbbbbaaaabbk',
      'kbbbbbbbbbbk',
      'kkkkkkkkkkkk',
      '....kccck...',
      '..kkkkkkkk..',
    ],
    palette: { k: '#1E1E22', a: '#7CF29C', b: '#34343A', c: '#9C9CA4' },
  },
  monitor: {
    rows: [
      'kkkkkkkkkkkk',
      'kbbbbbbbbbbk',
      'kbaabbaaaabk',
      'kbaabbbbbbbk',
      'kbbbbbaaaabk',
      'kbaabbbbbbbk',
      'kbbbbbbbbbbk',
      'kkkkkkkkkkkk',
      '....kccck...',
      '..kkkkkkkk..',
    ],
    palette: { k: '#1E1E22', a: '#FFFFFF', b: '#7F7BDE', c: '#9C9CA4' },
  },
  doc: {
    rows: [
      '.kkkkkkkk...',
      '.kaaaaaakk..',
      '.kaccccaakk.',
      '.kaaaaaaaak.',
      '.kaccccccak.',
      '.kaaaaaaaak.',
      '.kacccccaak.',
      '.kaaaaaaaak.',
      '.kaccccaaak.',
      '.kkkkkkkkkk.',
    ],
    palette: { k: '#1E1E22', a: '#FFFFFF', c: '#A9A4EE' },
  },
  globe: {
    rows: [
      '....kkkk....',
      '..kkaabbkk..',
      '.kaacbbbbbk.',
      '.kacccbbbbk.',
      'kaaccbbbbbbk',
      'kabbbbccbbbk',
      'kbbbbcccccbk',
      '.kbbbcccbbk.',
      '.kbbbbcbbbk.',
      '..kkbbbbkk..',
      '....kkkk....',
    ],
    palette: { k: '#1E1E22', a: '#CFE8FF', b: '#5BA8F5', c: '#5BC489' },
  },
  shield: {
    rows: [
      'kkkkkkkkkkkk',
      'kaaaaabbbbbk',
      'kaaaaabbbcbk',
      'kaaaaabbcbbk',
      'kacaacbcbbbk',
      '.kaacbcbbbk.',
      '.kaaacbbbbk.',
      '..kaaabbbk..',
      '...kaabbk...',
      '....kkkk....',
    ],
    palette: { k: '#1E1E22', a: '#C9C6F5', b: '#7F7BDE', c: '#FFFFFF' },
  },
  coin: {
    rows: [
      '...kkkkkk...',
      '..kaaaaaak..',
      '.kaabbbbbck.',
      'kaabbaabbcck',
      'kabbaabbbcck',
      'kabbaabbbcck',
      'kabbaabbbcck',
      'kabbbbbbccck',
      '.kbbbbbccck.',
      '..kcccccck..',
      '...kkkkkk...',
    ],
    palette: { k: '#1E1E22', a: '#FFF3B0', b: '#F7C94E', c: '#D69A1E' },
  },
  flame: {
    rows: [
      '.....k......',
      '....kak.....',
      '...kaak..k..',
      '..kaabak.kk.',
      '.kaabbbakkak',
      '.kabbcbbaaak',
      'kabbcccbbbak',
      'kabcccccbbak',
      'kabccaccbbak',
      '.kbccaacbbk.',
      '..kbcccbbk..',
      '...kkkkkk...',
    ],
    palette: { k: '#1E1E22', a: '#F0645A', b: '#F29A5C', c: '#F7C94E' },
  },
  cup: {
    rows: [
      '..kkkkkkkkkk..',
      'kkkaaaabbbckkk',
      'k.kaaaabbbck.k',
      'k.kaaaabbbck.k',
      '.kkaaaabbbckk.',
      '...kaaabbck...',
      '....kkabkk....',
      '.....kbbk.....',
      '....kcccck....',
      '...kkkkkkkk...',
    ],
    palette: { k: '#1E1E22', a: '#FFE9A8', b: '#F7C94E', c: '#C9962A' },
  },
};

// Keeps pixel edges sharp on web; not part of the native SvgProps typings.
const crisp = { shapeRendering: 'crispEdges' } as object;

export type PixelSprite = keyof typeof sprites;

/** Colour overrides for the cup, used by rank tiers (bronze, silver, gold). */
export type PixelTint = Partial<Record<'a' | 'b' | 'c', string>>;

type Props = { sprite: PixelSprite; size: number; locked?: boolean; tint?: PixelTint };

export const PixelBadge = memo(function PixelBadge({ sprite, size, locked, tint }: Props) {
  const { rows, palette } = sprites[sprite];
  const cols = rows[0].length;
  const colors: Record<string, string> = { ...palette, ...tint };
  const cells: { x: number; y: number; fill: string }[] = [];
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      const fill = locked ? (ch === 'k' ? '#C9C8C4' : '#E6E5E2') : colors[ch];
      cells.push({ x, y, fill });
    }),
  );
  return (
    <Svg width={size} height={(size * rows.length) / cols} viewBox={`0 0 ${cols} ${rows.length}`} {...crisp}>
      {cells.map((c) => (
        <Rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={1.02} height={1.02} fill={c.fill} />
      ))}
    </Svg>
  );
});
