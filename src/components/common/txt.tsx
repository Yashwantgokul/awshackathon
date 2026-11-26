import type { ReactNode } from 'react';
import { Platform, Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';

import { useAppStore } from '@/state/app-store';
import { colors, fonts } from '@/theme/tokens';

/** Type scale taken from the template: 40/34/32 display, 17–19 titles, 13 body. */
const variants = {
  display: { fontFamily: fonts.extrabold, fontSize: 34, lineHeight: 38, letterSpacing: -0.5 },
  h1: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 33, letterSpacing: -0.3 },
  h2: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 24 },
  h3: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 21 },
  title: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20 },
  small: { fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 18 },
  label: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 17 },
  kicker: { fontFamily: fonts.bold, fontSize: 10.5, lineHeight: 14, letterSpacing: 0.63 },
  stat: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 34, letterSpacing: -0.6 },
  mono: {
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'Menlo, Consolas, monospace' }),
    fontSize: 13,
    lineHeight: 19,
  },
} satisfies Record<string, TextStyle>;

export type TxtVariant = keyof typeof variants;

type Props = TextProps & {
  variant?: TxtVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
  children: ReactNode;
};

export function Txt({ variant = 'body', color = colors.ink, align, style, ...rest }: Props) {
  const { state } = useAppStore();
  const base = variants[variant];
  const scale = state.settings.largeText ? 1.12 : 1;
  return (
    <Text
      {...rest}
      style={[
        base,
        { color, textAlign: align },
        scale !== 1 && { fontSize: base.fontSize * scale, lineHeight: base.lineHeight * scale },
        style,
      ]}
    />
  );
}
