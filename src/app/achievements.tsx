import { StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/components/common/header';
import { ProgressBar } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Sticker } from '@/components/common/sticker';
import { Txt } from '@/components/common/txt';
import { AchievementBadge } from '@/components/progress/badge';
import { achievements } from '@/data/achievements';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';

export default function AchievementsScreen() {
  const { state } = useAppStore();
  const earned = achievements.filter((a) => state.unlocked.includes(a.id));
  const locked = achievements.filter((a) => !state.unlocked.includes(a.id));

  return (
    <Screen>
      <ScreenHeader fallback="/progress" title="Achievements" right={<View style={{ width: 46 }} />} />
      <View style={styles.body}>
        <View style={styles.summary}>
          <Sticker name="trophy" width={104} rotate={10} style={styles.trophy} />
          <Txt variant="display" color={colors.white}>
            {earned.length}
            <Txt variant="h2" color={colors.subtle}>
              {' '}
              / {achievements.length}
            </Txt>
          </Txt>
          <Txt variant="small" color={colors.subtle}>
            badges collected
          </Txt>
          <ProgressBar ratio={earned.length / achievements.length} color={colors.orange} track={colors.slate} height={6} />
        </View>

        <Txt variant="h2">Earned</Txt>
        <View style={styles.grid}>
          {earned.map((a) => (
            <View key={a.id} style={[styles.cell, { backgroundColor: colors.surface }]}>
              <AchievementBadge achievement={a} earned size={78} />
              <Txt variant="title" align="center">
                {a.title}
              </Txt>
              <Txt variant="small" color={colors.muted} align="center">
                {a.description}
              </Txt>
            </View>
          ))}
        </View>

        {locked.length > 0 && (
          <>
            <Txt variant="h2">Still to unlock</Txt>
            <View style={styles.grid}>
              {locked.map((a) => (
                <View key={a.id} style={[styles.cell, styles.lockedCell]}>
                  <AchievementBadge achievement={a} earned={false} size={78} />
                  <Txt variant="title" align="center" color={colors.muted}>
                    {a.title}
                  </Txt>
                  <Txt variant="small" color={colors.subtle} align="center">
                    {a.description}
                  </Txt>
                </View>
              ))}
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.lg, gap: space.lg },
  summary: { padding: space.xl, paddingRight: 130, borderRadius: radii.xl, backgroundColor: colors.charcoal, gap: 6 },
  trophy: { position: 'absolute', right: 18, top: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { flexGrow: 1, flexBasis: '45%', alignItems: 'center', gap: 6, padding: 16, borderRadius: radii.lg },
  lockedCell: { borderWidth: 1.5, borderColor: colors.surface, borderStyle: 'dashed' },
});
