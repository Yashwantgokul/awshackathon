import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/common/bits';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { labArt } from '@/components/common/lab-art';
import { Screen } from '@/components/common/screen';
import { TabPage } from '@/components/common/tab-page';
import { Txt } from '@/components/common/txt';
import { dsaUnits, findProblem } from '@/data/dsa';
import { useDsaT } from '@/i18n/dsa-strings';
import { useDsaProgress } from '@/services/mock/dsaProgressStore';
import { colors, radii } from '@/theme/tokens';

/** A checkpoint is a short test of the unit. Solve its problems to skip ahead. */
export default function CheckpointScreen() {
  const t = useDsaT();
  const { nodeId } = useLocalSearchParams<{ nodeId: string }>();
  const progress = useDsaProgress();
  const unit = dsaUnits.find((u) => u.nodes.some((node) => node.id === nodeId));
  const node = unit?.nodes.find((n) => n.id === nodeId);

  if (!unit || node?.kind !== 'checkpoint') {
    return (
      <Screen>
        <ScreenHeader fallback="/dsa" />
        <EmptyState icon="search" title={t('notFound')} body="" action={t('backToPath')} onAction={() => router.replace('/dsa')} />
      </Screen>
    );
  }

  const problems = (node.problemIds ?? []).flatMap((id) => findProblem(id) ?? []);
  const solved = problems.filter((problem) => progress.solved[problem.id]).length;

  return (
    <TabPage
      back="/dsa"
      color={colors.orange}
      title={t('checkpoint')}
      subtitle={`${t('unit')} ${unit.number}: ${unit.title}`}
      image={labArt.tree}
      headerExtra={
        <View style={styles.pill}>
          <Txt variant="label" color={colors.white} style={{ fontSize: 12.5 }}>{`${solved} / ${problems.length} ${t('solved')}`}</Txt>
        </View>
      }>
      <View style={{ gap: 12 }}>
        <Txt variant="body" color={colors.muted}>{t('checkpointBody')}</Txt>
        {problems.map((problem, i) => {
          const done = !!progress.solved[problem.id];
          return (
            <Pressable
              key={problem.id}
              accessibilityRole="button"
              accessibilityLabel={`${problem.title}. ${done ? t('solved') : t('notSolved')}`}
              onPress={() => router.push({ pathname: '/dsa/problem/[id]', params: { id: problem.id } })}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}>
              <View style={[styles.badge, done && { backgroundColor: '#5CC98B' }]}>
                {done ? <Icon name="check" size={20} color={colors.white} strokeWidth={3} /> : <Txt variant="display" color={colors.white} style={{ fontSize: 20, lineHeight: 24 }}>{i + 1}</Txt>}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt variant="title">{problem.title}</Txt>
                <Txt variant="small" color={colors.muted}>{`${problem.difficulty} · ${problem.tags.join(', ')}`}</Txt>
              </View>
              <Icon name="chevronRight" size={17} color={colors.muted} />
            </Pressable>
          );
        })}
      </View>
    </TabPage>
  );
}

const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: colors.charcoal, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radii.lg, backgroundColor: colors.surface },
  badge: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.orange },
});
