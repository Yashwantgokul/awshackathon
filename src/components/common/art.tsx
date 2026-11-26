import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme/tokens';
import type { ArtKind } from '@/types/course';

/**
 * Flat vector illustrations for courses and onboarding. Each drawing sits on a
 * 160×140 canvas with the template's ink outlines and pastel fills.
 */
const INK = colors.ink;

function Computer() {
  return (
    <G>
      <Rect x="22" y="22" width="116" height="78" rx="12" fill={colors.white} stroke={INK} strokeWidth="2.5" />
      <Rect x="32" y="32" width="96" height="58" rx="6" fill={colors.lilacSoft} />
      <Rect x="40" y="42" width="22" height="16" rx="3" fill={colors.yellow} stroke={INK} strokeWidth="1.6" />
      <Rect x="40" y="64" width="22" height="16" rx="3" fill={colors.orange} stroke={INK} strokeWidth="1.6" />
      <Rect x="70" y="42" width="50" height="38" rx="4" fill={colors.white} stroke={INK} strokeWidth="1.6" />
      <Path d="M76 52h30M76 60h22M76 68h26" stroke={colors.lavender} strokeWidth="2.4" strokeLinecap="round" />
      <Path d="M68 100l-6 16h36l-6-16" fill={colors.white} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <Path d="M52 118h56" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    </G>
  );
}

function Folders() {
  return (
    <G>
      <Path d="M24 46a8 8 0 0 1 8-8h26l8 9h50a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8z" fill={colors.yellow} stroke={INK} strokeWidth="2.5" />
      <Rect x="46" y="30" width="54" height="40" rx="5" fill={colors.white} stroke={INK} strokeWidth="2" transform="rotate(-8 73 50)" />
      <Path d="M56 46h30M56 54h20" stroke={colors.orange} strokeWidth="2.4" strokeLinecap="round" transform="rotate(-8 73 50)" />
      <Path d="M24 64a8 8 0 0 1 8-8h92a8 8 0 0 1 8 8v43a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8z" fill={colors.orangeSoft} stroke={INK} strokeWidth="2.5" />
      <Rect x="64" y="78" width="32" height="8" rx="4" fill={colors.white} stroke={INK} strokeWidth="1.8" />
    </G>
  );
}

function Terminal() {
  return (
    <G>
      <Rect x="18" y="24" width="124" height="90" rx="14" fill={colors.night} stroke={colors.slate} strokeWidth="2" />
      <Circle cx="34" cy="38" r="4" fill={colors.alert} />
      <Circle cx="46" cy="38" r="4" fill={colors.yellow} />
      <Circle cx="58" cy="38" r="4" fill="#5BC489" />
      <Path d="M32 60l10 8-10 8" stroke={colors.orange} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M50 76h24" stroke={colors.white} strokeWidth="3" strokeLinecap="round" />
      <Path d="M32 94h46M84 94h20" stroke={colors.lavender} strokeWidth="3" strokeLinecap="round" />
      <Rect x="112" y="88" width="10" height="12" rx="2" fill={colors.white} />
    </G>
  );
}

function Docs() {
  return (
    <G>
      <Rect x="54" y="20" width="76" height="98" rx="10" fill={colors.white} stroke={INK} strokeWidth="2.5" transform="rotate(8 92 69)" />
      <Rect x="30" y="24" width="76" height="98" rx="10" fill={colors.white} stroke={INK} strokeWidth="2.5" />
      <Path d="M44 44h40" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <Path d="M44 60h48M44 72h40M44 84h46M44 96h28" stroke={colors.subtle} strokeWidth="2.4" strokeLinecap="round" />
      <Path d="M100 92l22-22 9 9-22 22-12 3z" fill={colors.orange} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
    </G>
  );
}

function Globe() {
  return (
    <G>
      <Circle cx="76" cy="70" r="46" fill={colors.white} stroke={INK} strokeWidth="2.5" />
      <Path d="M30 70h92M76 24c14 14 20 29 20 46s-6 32-20 46c-14-14-20-29-20-46s6-32 20-46z" stroke={INK} strokeWidth="2" fill="none" />
      <Path d="M104 78l18-8 22 6v18c0 13-10 22-20 26-10-4-20-13-20-26z" fill={colors.green} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <Path d="M115 96l6 6 11-12" stroke={colors.white} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </G>
  );
}

function Keyboard() {
  const keys = [0, 1, 2, 3, 4, 5];
  return (
    <G>
      <Rect x="14" y="44" width="132" height="62" rx="12" fill={colors.white} stroke={INK} strokeWidth="2.5" />
      {keys.map((i) => (
        <Rect key={`a${i}`} x={24 + i * 19} y="54" width="14" height="12" rx="3" fill={i === 3 ? colors.orange : colors.surface} stroke={INK} strokeWidth="1.4" />
      ))}
      {keys.map((i) => (
        <Rect key={`b${i}`} x={30 + i * 19} y="71" width="14" height="12" rx="3" fill={i === 0 || i === 3 ? colors.lilac : colors.surface} stroke={INK} strokeWidth="1.4" />
      ))}
      <Rect x="44" y="88" width="72" height="10" rx="3" fill={colors.surface} stroke={INK} strokeWidth="1.4" />
    </G>
  );
}

const drawings: Record<ArtKind, () => React.JSX.Element> = {
  computer: Computer,
  folders: Folders,
  terminal: Terminal,
  docs: Docs,
  globe: Globe,
  keyboard: Keyboard,
};

export function CourseArt({ kind, width = 160 }: { kind: ArtKind; width?: number }) {
  const Drawing = drawings[kind];
  return (
    <Svg width={width} height={(width * 140) / 160} viewBox="0 0 160 140" pointerEvents="none">
      <Drawing />
    </Svg>
  );
}
