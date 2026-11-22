import { Image } from 'expo-image';
import { memo } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';

import {
  achievementArt,
  badgeArt,
  coinArt,
  courseArt,
  rankArt,
  type AchievementArt,
  type BadgeArt,
  type CourseArt,
  type RankName,
} from './art';

const P = 'fill-rule="evenodd" clip-rule="evenodd"';

/** Pixel stat icons drawn on a 32-unit grid. */
const statSvgs = {
  xp: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><path ${P} d="M14 0H18V2H14V0ZM12 6V2H14V6H12ZM10 10V6H12V10H10ZM6 12V10H10V12H6ZM2 14V12H6V14H2ZM2 18H0V14H2V18ZM6 20H2V18H6V20ZM10 22H6V20H10V22ZM12 26H10V22H12V26ZM14 30V26H12V30H14ZM18 30V32H14V30H18ZM20 26V30H18V26H20ZM22 22V26H20V22H22ZM26 20V22H22V20H26ZM30 18V20H26V18H30ZM30 14H32V18H30V14ZM26 12H30V14H26V12ZM22 10H26V12H22V10ZM20 6H22V10H20V6ZM20 6V2H18V6H20Z" fill="#020617"/><path ${P} d="M14 2H18V6H20V10H22V12H26V14H30V18H26V20H22V22H20V26H18V30H14V26H12V22H10V20H6V18H2V14H6V12H10V10H12V6H14V2Z" fill="#EAB308"/><path ${P} d="M18 2H16V16H18H20H22H26V12H22V10H20V6H18V2Z" fill="#FDE047"/><rect x="26" y="14" width="4" height="2" fill="#FDE047"/><path ${P} d="M18 2H16V6H18V10H20V12H22V14H26V16H30V14H26V12H22V10H20V6H18V2Z" fill="white"/><path ${P} d="M2 16H14H16V30H14V26H12V22H10V20H6V18H2V16Z" fill="#CA8A04"/><path ${P} d="M16 16H2V18H6V20H10V22H12V26H14V30H16V26V22V20V18V16Z" fill="#CA8A04"/></svg>`,
  streak: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 33 32" fill="none"><path ${P} d="M18.5 0H16.5V2H14.5V8H12.5V14H10.5V12H8.5V10H6.5V12H4.5V16H2.5V22H4.5V26H6.5V28H8.5V30H10.5V32H22.5V30H24.5V28H26.5V26H28.5V22H30.5V16H28.5V12H26.5V8H24.5V6H22.5V4H20.5V2H18.5V0ZM18.5 2V4H20.5V6H22.5V8H24.5V12H26.5V16H28.5V22H26.5V26H24.5V28H22.5V30H10.5V28H8.5V26H6.5V22H4.5V16H6.5V12H8.5V14H10.5V16H12.5V14H14.5V8H16.5V2H18.5Z" fill="#020617"/><path ${P} d="M18.5 2H16.5V8H14.5V14H12.5V16H10.5V14H8.5V12H6.5V16H4.5V22H6.5V26H8.5V28H10.5V30H12.5H14.5H16.5H18.5H20.5H22.5V28H24.5V26H26.5V22H28.5V16H26.5V12H24.5V8H22.5V6H20.5V4H18.5V2Z" fill="#FF7A00"/><path ${P} d="M18.5 10H20.5V12H22.5V16H24.5V24H22.5V26H20.5V28H18.5H12.5V26H10.5V24H8.5V18H10.5V20H12.5H14.5V18H16.5V12H18.5V10Z" fill="#FDE047"/></svg>`,
  streakOff: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 33 32" fill="none"><path ${P} d="M18.5 0H16.5V2H14.5V8H12.5V14H10.5V12H8.5V10H6.5V12H4.5V16H2.5V22H4.5V26H6.5V28H8.5V30H10.5V32H22.5V30H24.5V28H26.5V26H28.5V22H30.5V16H28.5V12H26.5V8H24.5V6H22.5V4H20.5V2H18.5V0ZM18.5 2V4H20.5V6H22.5V8H24.5V12H26.5V16H28.5V22H26.5V26H24.5V28H22.5V30H10.5V28H8.5V26H6.5V22H4.5V16H6.5V12H8.5V14H10.5V16H12.5V14H14.5V8H16.5V2H18.5Z" fill="#9C9CA4"/><path ${P} d="M18.5 2H16.5V8H14.5V14H12.5V16H10.5V14H8.5V12H6.5V16H4.5V22H6.5V26H8.5V28H10.5V30H12.5H14.5H16.5H18.5H20.5H22.5V28H24.5V26H26.5V22H28.5V16H26.5V12H24.5V8H22.5V6H20.5V4H18.5V2Z" fill="#E6E5E2"/></svg>`,
  badges: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><path ${P} d="M20 2H12V4H8V6H6V8H4V12H2V20H4V24H6V26H8V28H12V30H20V28H24V26H26V24H28V20H30V12H28V8H26V6H24V4H20V2ZM20 4V6H24V8H26V12H28V20H26V24H24V26H20V28H12V26H8V24H6V20H4V12H6V8H8V6H12V4H20Z" fill="#020617"/><path ${P} d="M20 4H12V6H8V8H6V12H4V20H6V24H8V26H12V28H20V26H24V24H26V20H28V12H26V8H24V6H20V4Z" fill="#14ADFF"/><rect x="4" y="12" width="6" height="8" fill="#75D1FF"/><rect x="10" y="10" width="12" height="12" fill="#EFF8FF"/><path ${P} d="M12 26H8V24H6V20H12V22V24V26Z" fill="#0080D4"/><path ${P} d="M12 6H8V8H6V12H12V10V8V6Z" fill="#2CBAFF"/><path ${P} d="M20 6H24V8H26V12H20V10V8V6Z" fill="#2CBAFF"/><path ${P} d="M20 26H24V24H26V20H20V22V24V26Z" fill="#75D1FF"/><rect x="22" y="12" width="6" height="8" fill="#B6E4FF"/><rect x="12" y="4" width="8" height="6" fill="#75D1FF"/></svg>`,
};

export type StatIconName = keyof typeof statSvgs;

/** XP star, streak flame and badge gem from the stat card. */
export const StatIcon = memo(function StatIcon({ name, size = 24 }: { name: StatIconName; size?: number }) {
  return <SvgXml xml={statSvgs[name]} width={size} height={size} />;
});

type ArtProps = { size: number; locked?: boolean; style?: StyleProp<ViewStyle> };

function Pixel({ source, size, locked, style }: ArtProps & { source: number }) {
  return (
    <View style={[{ width: size, height: size }, style]}>
      <Image
        source={source}
        // Locked art stays recognisable, just faded, so students can see what they're working towards.
        style={{ width: size, height: size, opacity: locked ? 0.32 : 1 }}
        contentFit="contain"
      />
    </View>
  );
}

export const ChapterBadge = memo(function ChapterBadge({ art, ...rest }: ArtProps & { art: BadgeArt }) {
  return <Pixel source={badgeArt[art]} {...rest} />;
});

export const CourseBadge = memo(function CourseBadge({ art, ...rest }: ArtProps & { art: CourseArt }) {
  return <Pixel source={courseArt[art]} {...rest} />;
});

export const AchievementArtwork = memo(function AchievementArtwork({ art, ...rest }: ArtProps & { art: AchievementArt }) {
  return <Pixel source={achievementArt[art]} {...rest} />;
});

export const RankCrest = memo(function RankCrest({ rank, ...rest }: ArtProps & { rank: RankName }) {
  return <Pixel source={rankArt[rank]} {...rest} />;
});

export const Coin = memo(function Coin(props: ArtProps) {
  return <Pixel source={coinArt} {...props} />;
});
