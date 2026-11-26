import { memo, useMemo } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { avatarSvg, type AvatarConfig } from './render';

type Props = { config: AvatarConfig; size: number; label?: string; rounded?: boolean };

/** Draws a DiceBear avatar locally from its config: no network needed. */
export const AvatarView = memo(function AvatarView({ config, size, label, rounded = true }: Props) {
  const xml = useMemo(() => avatarSvg(config), [config]);
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={label}
      style={{ width: size, height: size, borderRadius: rounded ? size / 2 : size * 0.28, overflow: 'hidden', backgroundColor: `#${config.bg}` }}>
      <SvgXml xml={xml} width={size} height={size} />
    </View>
  );
});
