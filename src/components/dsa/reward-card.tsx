import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { CountUp } from '@/components/game/rewards';
import { achievements } from '@/data/achievements';
import { useDsaT, type DsaStringKey } from '@/i18n/dsa-strings';
import { colors, radii, space } from '@/theme/tokens';
import type { DsaReward } from '@/types/dsa';

import { Crowns } from './wallet';

const BONUS: Record<DsaReward['bonuses'][number], DsaStringKey> = {
  no_hints: 'bonusNoHints',
  first_try: 'bonusFirstTry',
  daily: 'bonusDaily',
  checkpoint: 'bonusCheckpoint',
  legendary: 'bonusLegendary',
};

export function RewardStats({ reward, streak, dark = false }: { reward: DsaReward; streak: number; dark?: boolean }) {
  const t = useDsaT();
  const fg = dark ? colors.white : colors.ink;
  const tile = { backgroundColor: dark ? colors.graphite : colors.surface };
  const muted = dark ? colors.subtle : colors.muted;
  const streakUp = reward.streakEvent === 'extend';
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={[styles.tile, tile]} accessible accessibilityLabel={`${reward.xp} ${t('xpEarned')}`}>
          <Icon name="star" size={20} color={colors.yellow} />
          <CountUp to={reward.xp} prefix="+" variant="h2" color={fg} />
          <Txt variant="small" color={muted}>{t('xpEarned')}</Txt>
        </View>
        <View style={[styles.tile, tile]} accessible accessibilityLabel={`${reward.gems} ${t('gemsEarned')}`}>
          <Icon name="sparkle" size={20} color={colors.lavender} />
          <CountUp to={reward.gems} prefix="+" variant="h2" color={fg} />
          <Txt variant="small" color={muted}>{t('gemsEarned')}</Txt>
        </View>
        <View style={[styles.tile, tile, streakUp && { backgroundColor: colors.peach }]} accessible accessibilityLabel={`${t('streak')}: ${streak}`}>
          <Icon name="flame" size={20} color={colors.orange} />
          <Txt variant="h2" color={streakUp ? colors.ink : fg}>{streak}</Txt>
          <Txt variant="small" numberOfLines={1} color={streakUp ? colors.orangeDeep : muted}>{streakUp ? t('streakExtended') : t('streak')}</Txt>
        </View>
      </View>
      {reward.crowns > 0 && (
        <View style={[styles.line, tile]}>
          <Txt variant="label" color={fg} style={{ flex: 1 }}>{t('crownLevel')}</Txt>
          <Crowns count={reward.crowns} size={15} light={dark} />
        </View>
      )}
      {!!reward.bonuses.length && (
        <View style={styles.chips}>
          {reward.bonuses.map((bonus) => (
            <View key={bonus} style={styles.chip}>
              <Icon name="check" size={13} color={colors.green} />
              <Txt variant="small" color={colors.green}>{t(BONUS[bonus])}</Txt>
            </View>
          ))}
        </View>
      )}
      {reward.energyRefilled && (
        <View style={[styles.line, tile]}>
          <Icon name="bolt" size={16} color={colors.yellow} />
          <Txt variant="label" color={fg}>{t('energyFull')}</Txt>
        </View>
      )}
      {reward.badges.map((id) => (
        <View key={id} style={[styles.line, { backgroundColor: colors.lilacSoft }]}>
          <Icon name="trophy" size={17} color={colors.violetDeep} />
          <Txt variant="label" color={colors.indigoInk} style={{ flex: 1 }}>{`${t('badgeEarned')}: ${achievements.find((a) => a.id === id)?.title ?? id}`}</Txt>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  row: { flexDirection: 'row', gap: space.sm },
  tile: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 12, paddingHorizontal: 4, borderRadius: radii.md },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderRadius: radii.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 12, backgroundColor: colors.greenSoft },
});
