import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { dailyPool, dsaUnits, findProblem } from '@/data/dsa';
import { useDsaT } from '@/i18n/dsa-strings';
import { useDsaProgress } from '@/services/mock/dsaProgressStore';
import { colors, radii } from '@/theme/tokens';
import { dailyProblemId, dayKey, XP } from '@/utils/dsa-rules';

import { useNow } from './wallet';

export function useDailyProblem() {
  const progress = useDsaProgress();
  const now = useNow(60000);
  const problem = findProblem(dailyProblemId(dailyPool, now));
  return { problem, done: progress.dailyDone.includes(dayKey(now)) };
}

/** Entry point on Home and Learn, with today's shared problem. */
export function DsaQuestCard() {
  const t = useDsaT();
  const progress = useDsaProgress();
  const { problem, done } = useDailyProblem();
  const total = dsaUnits.reduce((sum, unit) => sum + unit.nodes.length, 0);
  const finished = Object.keys(progress.nodes).length;

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('questTitle')}. ${finished} / ${total}`}
        onPress={() => router.push('/dsa')}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
        <View style={styles.icon}>
          <Icon name="code" size={25} color={colors.ink} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt variant="h3" color={colors.white} numberOfLines={1}>{t('questTitle')}</Txt>
          <Txt variant="small" color="#B9B8C0" numberOfLines={2}>{t('questTagline')}</Txt>
        </View>
        <Txt variant="label" color={colors.orange}>{`${finished}/${total}`}</Txt>
        <Icon name="chevronRight" size={18} color={colors.white} />
      </Pressable>
      {problem && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('dailyProblem')}: ${problem.title}${done ? `. ${t('dailySolved')}` : ''}`}
          onPress={() => router.push({ pathname: '/dsa/problem/[id]', params: { id: problem.id } })}
          style={({ pressed }) => [styles.daily, pressed && styles.pressed]}>
          <Icon name={done ? 'check' : 'calendar'} size={17} color={done ? '#7DD3A3' : colors.yellow} />
          <View style={{ flex: 1 }}>
            <Txt variant="kicker" color={colors.subtle}>{(done ? t('dailySolved') : t('dailyProblem')).toUpperCase()}</Txt>
            <Txt variant="label" color={colors.white} numberOfLines={1}>{problem.title}</Txt>
          </View>
          {!done && <Txt variant="label" color={colors.yellow}>{`+${XP.daily} XP`}</Txt>}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8, padding: 10, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  main: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 4 },
  pressed: { opacity: 0.85 },
  icon: { width: 50, height: 50, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.orange },
  daily: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, paddingHorizontal: 12, borderRadius: 18, backgroundColor: colors.slate },
});
