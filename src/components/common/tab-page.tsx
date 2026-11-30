import type { Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { DESKTOP_MAX, useDesktop } from '@/hooks/use-desktop';
import { colors, space, TAB_BAR_HEIGHT } from '@/theme/tokens';

import { CircleButton } from './button';
import { goBack } from './header';
import { Screen } from './screen';
import { Image, type ImageSource } from 'expo-image';

import { Sticker, type StickerName } from './sticker';
import { Txt } from './txt';

type Props = {
  /** Header colour. Each tab has its own, but the layout is always the same. */
  color: string;
  title: string;
  subtitle?: string;
  sticker?: StickerName;
  /** A picture instead of a named sticker, for art made for one tab. */
  image?: ImageSource;
  /** A drawn illustration (SVG) in the sticker's place. */
  art?: ReactNode;
  /** Dark text on light colours, white on dark ones. */
  dark?: boolean;
  /** Where the back button goes. Leave it out on the four main tabs. */
  back?: Href;
  /** Extra header content, such as stat pills or a search box. */
  headerExtra?: ReactNode;
  children: ReactNode;
};

/**
 * Shared look for the Learn, Labs and Me tabs: a coloured header with a big title and a sticker,
 * then a white rounded sheet that holds the content. Same shape everywhere, so tabs feel related.
 */
export function TabPage({ color, title, subtitle, sticker, image, art, dark = true, back, headerExtra, children }: Props) {
  const insets = useSafeAreaInsets();
  const desktop = useDesktop();
  const ink = dark ? colors.ink : colors.white;
  return (
    <Screen edgeToEdge constrain={false} background={color} statusBar={dark ? 'dark' : 'light'} contentStyle={{ flexGrow: 1, paddingBottom: 0 }}>
      <View style={[styles.header, { paddingTop: insets.top + space.lg }, desktop && styles.deskHeader]}>
        <Svg width="390" height="300" viewBox="0 0 390 300" style={styles.deco} pointerEvents="none">
          <Path d="M150 0c10 60 60 90 20 150s30 120 80 160" fill="none" stroke={ink} strokeWidth="1.2" strokeDasharray="5 6" opacity=".35" />
          <Circle cx="310" cy="60" r="2.5" fill={colors.white} />
        </Svg>
        {art ? (
          <View style={[styles.picture, { top: insets.top + 8 }, desktop && styles.deskPicture]} pointerEvents="none">
            {art}
          </View>
        ) : image ? (
          <Image source={image} contentFit="contain" accessible={false} style={[styles.picture, { top: insets.top + 2 }, desktop && styles.deskPicture]} />
        ) : sticker ? (
          <Sticker name={sticker} width={desktop ? 200 : 150} rotate={-8} style={[styles.sticker, { top: insets.top + 6 }, desktop && { top: 24 }]} />
        ) : null}
        {back && <CircleButton icon="chevronLeft" label="Back" variant={dark ? 'outline' : 'soft'} color={ink} onPress={() => goBack(back)} />}
        <Txt variant="display" color={ink} style={desktop ? { fontSize: 52, lineHeight: 56, maxWidth: '60%' } : { fontSize: title.length > 9 ? 34 : 40, lineHeight: title.length > 9 ? 38 : 44, maxWidth: '68%' }}>
          {title}
        </Txt>
        {subtitle && (
          <Txt variant="body" color={dark ? '#4A2A16' : '#EFEEFF'} style={{ maxWidth: desktop ? 420 : 190 }}>
            {subtitle}
          </Txt>
        )}
        {desktop && headerExtra ? <View style={{ maxWidth: 560, gap: space.md }}>{headerExtra}</View> : headerExtra}
      </View>
      <View style={[styles.sheet, { paddingBottom: (back || desktop ? 0 : TAB_BAR_HEIGHT) + insets.bottom + space.xxl }, desktop && styles.deskSheet]}>
        {desktop ? <View style={styles.deskColumn}>{children}</View> : children}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  deskPicture: { top: 20, right: 20, width: 200, height: 200 },
  deskHeader: { width: '100%', maxWidth: DESKTOP_MAX, alignSelf: 'center', paddingHorizontal: 0, paddingTop: 40, paddingBottom: 44 },
  deskSheet: { minHeight: 600, paddingHorizontal: 32, paddingTop: 28, borderTopLeftRadius: 40, borderTopRightRadius: 40 },
  deskColumn: { width: '100%', maxWidth: DESKTOP_MAX, alignSelf: 'center', gap: 18 },
  header: { paddingHorizontal: space.gutter, paddingBottom: 30, gap: space.md },
  deco: { position: 'absolute', left: 0, top: 0 },
  sticker: { position: 'absolute', right: 6 },
  picture: { position: 'absolute', right: 4, width: 150, height: 150, transform: [{ rotate: '-6deg' }] },
  sheet: {
    flexGrow: 1,
    backgroundColor: colors.white,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    paddingTop: 18,
    gap: 14,
    minHeight: 500,
    paddingHorizontal: 14,
  },
});
