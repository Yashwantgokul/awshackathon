import { Image } from 'expo-image';
import type { ImageStyle, StyleProp } from 'react-native';

/** Bundled sticker artwork, used sparingly for rewards and moments of delight. */
const sources = {
  trophy: { file: require('../../../assets/stickers/trophy.png'), ratio: 608 / 640 },
  gradCap: { file: require('../../../assets/stickers/grad-cap.png'), ratio: 640 / 530 },
  flame: { file: require('../../../assets/stickers/flame.png'), ratio: 1 },
  globe: { file: require('../../../assets/stickers/curious-globe.png'), ratio: 1 },
  sparkles: { file: require('../../../assets/stickers/sparkles.png'), ratio: 1 },
  pipRocket: { file: require('../../../assets/stickers/pip-rocket.png'), ratio: 1 },
  pipDetective: { file: require('../../../assets/stickers/pip-detective.png'), ratio: 1 },
  pipThinking: { file: require('../../../assets/stickers/pip-thinking.png'), ratio: 1 },
  pipWizard: { file: require('../../../assets/stickers/pip-wizard.png'), ratio: 1 },
  pipCoffee: { file: require('../../../assets/stickers/pip-coffee.png'), ratio: 1 },
  pipHeadphones: { file: require('../../../assets/stickers/pip-headphones.png'), ratio: 1 },
};

export type StickerName = keyof typeof sources;

export function Sticker({
  name,
  width,
  rotate = 0,
  style,
}: {
  name: StickerName;
  width: number;
  rotate?: number;
  style?: StyleProp<ImageStyle>;
}) {
  const { file, ratio } = sources[name];
  return (
    <Image
      source={file}
      contentFit="contain"
      accessible={false}
      style={[{ width, height: width / ratio, transform: [{ rotate: `${rotate}deg` }] }, style]}
    />
  );
}
