import type { Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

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
  const ink = dark ? colors.ink : colors.white;
  return (
    <Screen edgeToEdge background={color} statusBar={dark ? 'dark' : 'light'} contentStyle={{ flexGrow: 1, paddingBottom: 0 }}>
      <View style={[styles.header, { paddingTop: insets.top + space.lg }]}>
        <Svg width="390" height="300" viewBox="0 0 390 300" style={styles.deco} pointerEvents="none">
          <Path d="M150 0c10 60 60 90 20 150s30 120 80 160" fill="none" stroke={ink} strokeWidth="1.2" strokeDasharray="5 6" opacity=".35" />
          <Circle cx="310" cy="60" r="2.5" fill={colors.white} />
        </Svg>
        {art ? (
          <View style={[styles.picture, { top: insets.top + 8 }]} pointerEvents="none">
            {art}
          </View>
        ) : image ? (
          <Image source={image} contentFit="contain" accessible={false} style={[styles.picture, { top: insets.top + 2 }]} />
        ) : sticker ? (
          <Sticker name={sticker} width={150} rotate={-8} style={[styles.sticker, { top: insets.top + 6 }]} />
        ) : null}
        {back && <CircleButton icon="chevronLeft" label="Back" variant={dark ? 'outline' : 'soft'} color={ink} onPress={() => goBack(back)} />}
        <Txt variant="display" color={ink} style={{ fontSize: title.length > 9 ? 34 : 40, lineHeight: title.length > 9 ? 38 : 44, maxWidth: '68%' }}>
          {title}
        </Txt>
        {subtitle && (
          <Txt variant="body" color={dark ? '#4A2A16' : '#EFEEFF'} style={{ maxWidth: 190 }}>
            {subtitle}
          </Txt>
        )}
        {headerExtra}
      </View>
      <View style={[styles.sheet, { paddingBottom: (back ? 0 : TAB_BAR_HEIGHT) + insets.bottom + space.xxl }]}>{children}</View>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
