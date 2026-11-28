import type { ReactElement } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme/tokens';

/**
 * Line icons drawn in the template's own style: 24px grid, rounded caps,
 * 1.8–2px strokes. Kept in one place so every screen uses identical glyphs.
 */
const glyphs = {
  home: (c: string) => (
    <>
      <Path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19z" />
      <Path d="M10 20.5v-5h4v5" stroke={c} />
    </>
  ),
  book: () => (
    <Path d="M3 5c3-1 6-1 9 1v14c-3-2-6-2-9-1zM21 5c-3-1-6-1-9 1v14c3-2 6-2 9-1z" />
  ),
  chart: () => <Path d="M6 20V12M12 20V5M18 20v-6" />,
  user: () => (
    <>
      <Circle cx="12" cy="8.5" r="3.8" />
      <Path d="M4.5 20c1.2-3.6 4-5.3 7.5-5.3s6.3 1.7 7.5 5.3" />
    </>
  ),
  arrowRight: () => <Path d="M5 12h14M13 6l6 6-6 6" />,
  arrowLeft: () => <Path d="M19 12H5M11 6l-6 6 6 6" />,
  chevronLeft: () => <Path d="M15 5l-7 7 7 7" />,
  chevronRight: () => <Path d="M9 5l7 7-7 7" />,
  chevronDown: () => <Path d="M6 9l6 6 6-6" />,
  bell: () => (
    <>
      <Path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" />
      <Path d="M10 20a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  search: () => (
    <>
      <Circle cx="11" cy="11" r="6.5" />
      <Path d="M16 16l4.5 4.5" />
    </>
  ),
  close: () => <Path d="M6 6l12 12M18 6 6 18" />,
  check: () => <Path d="M5 12.5l4.2 4.2L19 7" />,
  lock: () => (
    <>
      <Rect x="5" y="10.5" width="14" height="10" rx="3" />
      <Path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  play: (c: string) => <Path d="M8 5.5v13l10.5-6.5z" fill={c} />,
  bolt: (c: string) => <Path d="M13 2 4 14h7l-1 8 9-12h-7z" fill={c} stroke="none" />,
  flame: (c: string) => (
    <Path
      d="M12 21c-4 0-6.5-2.6-6.5-6.2 0-3.6 2.8-5.4 3.7-8.8.2-.8 1.1-1 1.6-.4 1 1.3 1.4 2.8 1.4 4.2 1-.6 1.6-1.6 1.8-2.6.1-.6.9-.8 1.3-.3 1.4 1.7 3.2 4.2 3.2 7.9C18.5 18.4 16 21 12 21z"
      fill={c}
      stroke="none"
    />
  ),
  star: (c: string) => (
    <Path
      d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"
      fill={c}
      stroke="none"
    />
  ),
  trophy: () => (
    <>
      <Path d="M8 4h8v5a4 4 0 0 1-8 0z" />
      <Path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20.5h7M10 17h4" />
    </>
  ),
  folder: () => (
    <Path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />
  ),
  folderPlus: () => (
    <>
      <Path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />
      <Path d="M12 10.5v5M9.5 13h5" />
    </>
  ),
  file: () => (
    <>
      <Path d="M6.5 3.5h7l4 4v12a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z" />
      <Path d="M13.5 3.5v4h4M9 13h6M9 16.5h4" />
    </>
  ),
  terminal: () => (
    <>
      <Rect x="3" y="4.5" width="18" height="15" rx="3" />
      <Path d="M7 10l3 2.5L7 15M12.5 15.5H17" />
    </>
  ),
  monitor: () => (
    <>
      <Rect x="3" y="4" width="18" height="12.5" rx="2.5" />
      <Path d="M9 20.5h6M12 16.5v4" />
    </>
  ),
  cloud: () => (
    <Path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.9 8.6 4.95 4.95 0 0 1 17 18.5z" />
  ),
  clock: () => (
    <>
      <Circle cx="12" cy="12" r="8.5" />
      <Path d="M12 7.5V12l3 2" />
    </>
  ),
  layers: () => (
    <>
      <Path d="M12 3.5 3.5 8 12 12.5 20.5 8z" />
      <Path d="M3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5" />
    </>
  ),
  settings: () => (
    <>
      {/* Cog: toothed outer ring with a centre hole. */}
      <Path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <Circle cx="12" cy="12" r="3" />
    </>
  ),
  globe: () => (
    <>
      <Circle cx="12" cy="12" r="8.5" />
      <Path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5S9.6 5.9 12 3.5z" />
    </>
  ),
  shield: () => (
    <>
      <Path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z" />
      <Path d="M9 12l2.2 2.2L15.5 10" />
    </>
  ),
  help: () => (
    <>
      <Circle cx="12" cy="12" r="8.5" />
      <Path d="M9.6 9.6a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.7M12 17.2v.1" />
    </>
  ),
  info: () => (
    <>
      <Circle cx="12" cy="12" r="8.5" />
      <Path d="M12 11v5.5M12 7.8v.1" />
    </>
  ),
  edit: () => <Path d="M4.5 19.5l1-4L15.8 5.2a2 2 0 0 1 2.9 0l.1.1a2 2 0 0 1 0 2.9L8.5 18.5zM13.5 7.5l3 3" />,
  plus: () => <Path d="M12 5v14M5 12h14" />,
  expand: () => <Path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" />,
  collapse: () => <Path d="M9 4.5V9H4.5M19.5 9H15V4.5M15 19.5V15h4.5M4.5 15H9v4.5" />,
  power: () => <Path d="M12 3.5v7M7.2 6.4a7.5 7.5 0 1 0 9.6 0" />,
  refresh: () => <Path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4" />,
  undo: () => <Path d="M9 5.5 4.5 10 9 14.5M5 10h9.5a4.5 4.5 0 0 1 0 9H11" />,
  redo: () => <Path d="M15 5.5l4.5 4.5-4.5 4.5M19 10H9.5a4.5 4.5 0 0 0 0 9H13" />,
  wifi: () => (
    <>
      <Path d="M3.5 9.5a12 12 0 0 1 17 0M6.5 12.8a7.6 7.6 0 0 1 11 0M9.5 16a3.3 3.3 0 0 1 5 0" />
      <Circle cx="12" cy="19" r=".6" />
    </>
  ),
  cpu: () => (
    <>
      <Rect x="6.5" y="6.5" width="11" height="11" rx="2" />
      <Path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" />
    </>
  ),
  target: () => (
    <>
      <Circle cx="12" cy="12" r="8.5" />
      <Circle cx="12" cy="12" r="4.5" />
      <Circle cx="12" cy="12" r=".8" />
    </>
  ),
  keyboard: () => (
    <>
      <Rect x="2.5" y="6" width="19" height="12" rx="2.5" />
      <Path d="M6.5 10h.1M10 10h.1M13.5 10h.1M17 10h.1M7.5 14h9" />
    </>
  ),
  grid: () => (
    <>
      <Rect x="4" y="4" width="6.5" height="6.5" rx="2" />
      <Rect x="13.5" y="4" width="6.5" height="6.5" rx="2" />
      <Rect x="4" y="13.5" width="6.5" height="6.5" rx="2" />
      <Rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2" />
    </>
  ),
  moon: () => <Path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />,
  textSize: () => <Path d="M4 18 8.5 6h1L14 18M5.6 14h6.8M15 18l2.6-7h.8L21 18M15.8 16h4.4" />,
  motion: () => (
    <>
      <Circle cx="15" cy="12" r="5" />
      <Path d="M3 9h5M3 12h4M3 15h5" />
    </>
  ),
  logout: () => <Path d="M14 4.5h3.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H14M10 16l-4-4 4-4M6 12h9.5" />,
  sparkle: (c: string) => (
    <Path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" fill={c} stroke="none" />
  ),
  list: () => <Path d="M8.5 6.5H20M8.5 12H20M8.5 17.5H20M4 6.5h.1M4 12h.1M4 17.5h.1" />,
  calendar: () => (
    <>
      <Rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <Path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  mail: () => (
    <>
      <Rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <Path d="m4 7 8 6 8-6" />
    </>
  ),
  phone: () => (
    <>
      <Rect x="7" y="2.5" width="10" height="19" rx="2.6" />
      <Path d="M10.5 18.5h3" />
    </>
  ),
  code: () => <Path d="M8.5 8 4.5 12l4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13" />,
  task: () => (
    <>
      <Rect x="3" y="3" width="18" height="18" rx="5" />
      <Path d="M7 9l1.5 1.5L11 8M7 15l1.5 1.5L11 14M13.5 9.5h3.5M13.5 15.5h3.5" />
    </>
  ),
  externalLink: () => (
    <Path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  ),
  dots: (c: string) => (
    <>
      <Circle cx="5" cy="12" r="1.8" fill={c} stroke="none" />
      <Circle cx="12" cy="12" r="1.8" fill={c} stroke="none" />
      <Circle cx="19" cy="12" r="1.8" fill={c} stroke="none" />
    </>
  ),
  translate: () => (
    <Path d="M3.5 5.5h9M8 3.5v2M10.5 5.5c-.8 3.7-3.4 6.6-6.5 8M5.5 9c1.2 2 3 3.7 5 4.6M12.5 20.5l4-9.5 4 9.5M14 17h5" />
  ),
} satisfies Record<string, (color: string) => ReactElement>;

export type IconName = keyof typeof glyphs;

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export function Icon({ name, size = 20, color = colors.ink, strokeWidth = 1.9 }: Props) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      pointerEvents="none">
      {glyphs[name](color)}
    </Svg>
  );
}
