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


/** DSA Quest: a binary tree on a code card, with braces. */
function Dsa() {
  return (
    <G>
      <Rect x="20" y="20" width="120" height="100" rx="14" fill={colors.white} stroke={INK} strokeWidth="2.5" />
      <Path d="M80 44L56 70M80 44l24 26M56 70L44 94M56 70l12 24" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <Circle cx="80" cy="42" r="11" fill={colors.orange} stroke={INK} strokeWidth="2.2" />
      <Circle cx="56" cy="70" r="10" fill={colors.yellow} stroke={INK} strokeWidth="2.2" />
      <Circle cx="104" cy="70" r="10" fill={colors.lilac} stroke={INK} strokeWidth="2.2" />
      <Circle cx="44" cy="96" r="9" fill={colors.lilacSoft} stroke={INK} strokeWidth="2" />
      <Circle cx="68" cy="96" r="9" fill={colors.lilacSoft} stroke={INK} strokeWidth="2" />
      <Path d="M30 32l-8 8 8 8M130 32l8 8-8 8" stroke={colors.violetDeep} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </G>
  );
}

/** Key Hunt: a golden key leaving a locked folder. */
function Key() {
  return (
    <G>
      <Path d="M20 50a8 8 0 0 1 8-8h26l8 9h52a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8z" fill={colors.lilacSoft} stroke={INK} strokeWidth="2.5" />
      <Rect x="46" y="72" width="40" height="34" rx="8" fill={colors.indigoInk} stroke={INK} strokeWidth="2" />
      <Path d="M54 72v-8a12 12 0 0 1 24 0v8" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <Circle cx="66" cy="88" r="4" fill={colors.yellow} />
      <G transform="rotate(-28 112 52)">
        <Circle cx="112" cy="44" r="15" fill={colors.yellow} stroke={INK} strokeWidth="2.5" />
        <Circle cx="112" cy="44" r="5.5" fill={colors.lilacSoft} stroke={INK} strokeWidth="2" />
        <Rect x="108" y="58" width="8" height="40" rx="3" fill={colors.yellow} stroke={INK} strokeWidth="2.5" />
        <Path d="M116 78h12M116 90h9" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      </G>
    </G>
  );
}

/** RCA Arena: a magnifier over a spiking graph. */
function Incident() {
  return (
    <G>
      <Rect x="14" y="26" width="118" height="84" rx="14" fill={colors.white} stroke={INK} strokeWidth="2.5" />
      <Path d="M26 90l20-18 16 10 20-34 14 18 22-16" stroke={colors.alert} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M26 98h96" stroke={colors.hairline} strokeWidth="2" strokeLinecap="round" />
      <Circle cx="98" cy="56" r="4.5" fill={colors.alert} />
      <Circle cx="108" cy="82" r="22" fill="rgba(255,255,255,0.7)" stroke={INK} strokeWidth="3" />
      <Path d="M124 98l16 16" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <Path d="M100 80l6 6 11-12" stroke={colors.green} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </G>
  );
}

/** System Design Lab: boxes joined into an architecture. */
function Architecture() {
  return (
    <G>
      <Path d="M80 44v22M80 66H44v18M80 66h36v18" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Rect x="54" y="18" width="52" height="28" rx="8" fill={colors.orange} stroke={INK} strokeWidth="2.5" />
      <Path d="M66 32h28" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <Rect x="18" y="84" width="52" height="30" rx="8" fill={colors.lilac} stroke={INK} strokeWidth="2.5" />
      <Path d="M30 99h28" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <Rect x="90" y="84" width="52" height="30" rx="8" fill={colors.white} stroke={INK} strokeWidth="2.5" />
      <Path d="M100 92v14M110 92v14M120 92v14M130 92v14" stroke={colors.green} strokeWidth="3" strokeLinecap="round" />
    </G>
  );
}

/** Computer Networks: a globe linked to packet nodes. */
function Network() {
  return (
    <G>
      <Path d="M80 70L34 38M80 70l48-32M80 70L40 108M80 70l44 38" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <Circle cx="80" cy="70" r="26" fill={colors.white} stroke={INK} strokeWidth="2.5" />
      <Path d="M54 70h52M80 44c8 8 12 17 12 26s-4 18-12 26c-8-8-12-17-12-26s4-18 12-26z" stroke={INK} strokeWidth="1.8" fill="none" />
      <Rect x="18" y="26" width="32" height="22" rx="6" fill={colors.orange} stroke={INK} strokeWidth="2.2" />
      <Rect x="112" y="26" width="32" height="22" rx="6" fill={colors.yellow} stroke={INK} strokeWidth="2.2" />
      <Rect x="22" y="98" width="32" height="22" rx="6" fill={colors.lilac} stroke={INK} strokeWidth="2.2" />
      <Rect x="108" y="98" width="32" height="22" rx="6" fill={colors.white} stroke={INK} strokeWidth="2.2" />
      <Path d="M26 37h16M120 37h16M30 109h16M116 109h16" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    </G>
  );
}

/** DBMS: a database cylinder with a table beside it. */
function Database() {
  return (
    <G>
      <Rect x="86" y="30" width="54" height="52" rx="8" fill={colors.white} stroke={INK} strokeWidth="2.5" />
      <Path d="M86 48h54M86 65h54M104 30v52" stroke={INK} strokeWidth="1.8" />
      <Rect x="86" y="30" width="54" height="18" rx="8" fill={colors.yellow} stroke={INK} strokeWidth="2.5" />
      <Path d="M20 44v58c0 9 19 16 42 16s42-7 42-16V44" fill={colors.lilacSoft} stroke={INK} strokeWidth="2.5" />
      <Path d="M20 73c0 9 19 16 42 16s42-7 42-16" fill="none" stroke={INK} strokeWidth="2.2" />
      <Path d="M20 44c0 9 19 16 42 16s42-7 42-16-19-16-42-16-42 7-42 16z" fill={colors.orange} stroke={INK} strokeWidth="2.5" />
      <Circle cx="38" cy="82" r="3" fill={INK} />
      <Circle cx="38" cy="106" r="3" fill={INK} />
    </G>
  );
}

/** Operating Systems: a chip with a gear and process bars. */
function Os() {
  return (
    <G>
      <Path d="M52 18v14M72 18v14M92 18v14M112 18v14M52 108v14M72 108v14M92 108v14M112 108v14M20 48h14M20 70h14M20 92h14M126 48h14M126 70h14M126 92h14" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <Rect x="34" y="32" width="92" height="76" rx="12" fill={colors.white} stroke={INK} strokeWidth="2.5" />
      <Circle cx="80" cy="70" r="22" fill={colors.orange} stroke={INK} strokeWidth="2.5" />
      <Circle cx="80" cy="70" r="8" fill={colors.white} stroke={INK} strokeWidth="2.2" />
      <Path d="M80 42v8M80 90v8M52 70h8M100 70h8M60 50l6 6M94 84l6 6M100 50l-6 6M66 84l-6 6" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
      <Path d="M42 44h14M42 52h8" stroke={colors.lavender} strokeWidth="2.4" strokeLinecap="round" />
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
  dsa: Dsa,
  key: Key,
  incident: Incident,
  architecture: Architecture,
  network: Network,
  database: Database,
  os: Os,
};

export function CourseArt({ kind, width = 160 }: { kind: ArtKind; width?: number }) {
  const Drawing = drawings[kind];
  return (
    <Svg width={width} height={(width * 140) / 160} viewBox="0 0 160 140" pointerEvents="none">
      <Drawing />
    </Svg>
  );
}
