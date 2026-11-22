import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/components/common/icon';
import { Sticker } from '@/components/common/sticker';
import { colors, tones } from '@/theme/tokens';
import type { Achievement } from '@/types/user';

/** Scalloped medal for achievements; locked badges render as a quiet outline. */
export function AchievementBadge({ achievement, earned, size = 72 }: { achievement: Achievement; earned: boolean; size?: number }) {
  const tone = tones[achievement.tone];
  const fill = earned ? tone.bg : colors.surface;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 72 72" style={StyleSheet.absoluteFill}>
        <Path
          d="M36 3l7.4 5.3 9.1-.6 3.4 8.5 8.1 4.2-1.5 9 4.5 7.9-6.2 6.7.4 9.1-8.7 2.7-4.3 8.1-8.9-2-8 4.3-7.4-5.3-9.1.6-3.4-8.5-8.1-4.2 1.5-9L3.8 34.6 10 27.9 9.6 18.8l8.7-2.7 4.3-8.1 8.9 2z"
          fill={fill}
          stroke={earned ? colors.ink : colors.hairline}
          strokeWidth={earned ? 1.6 : 1.4}
          strokeLinejoin="round"
          strokeDasharray={earned ? undefined : '3 3'}
        />
      </Svg>
      {/* Positioned so it paints above the absolutely positioned medal on web. */}
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        {earned ? (
          <Sticker name={achievement.sticker} width={size * 0.56} />
        ) : (
          <Icon name="lock" size={size * 0.3} color={colors.subtle} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ center: { alignItems: 'center', justifyContent: 'center' } });
