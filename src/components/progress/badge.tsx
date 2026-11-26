import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { AchievementArtwork } from '@/components/game/game-icon';
import { colors, tones } from '@/theme/tokens';
import type { Achievement } from '@/types/user';

/** Pixel-art achievement on a soft tinted disc; locked ones show as a silhouette with a lock. */
export function AchievementBadge({ achievement, earned, size = 72 }: { achievement: Achievement; earned: boolean; size?: number }) {
  const tone = tones[achievement.tone];
  return (
    <View
      style={[
        styles.disc,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: earned ? tone.bg : colors.surface,
        },
      ]}>
      <AchievementArtwork art={achievement.art} size={size * 0.66} locked={!earned} />
      {!earned && (
        <View style={[styles.lock, { width: size * 0.34, height: size * 0.34, borderRadius: size * 0.17 }]}>
          <Icon name="lock" size={size * 0.17} color={colors.white} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  disc: { alignItems: 'center', justifyContent: 'center' },
  lock: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    backgroundColor: colors.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
});
