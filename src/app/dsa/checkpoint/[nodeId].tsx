import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/common/bits';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { dsaUnits, findProblem } from '@/data/dsa';
import { useDsaT } from '@/i18n/dsa-strings';
import { useDsaProgress } from '@/services/mock/dsaProgressStore';
import { colors, radii, space } from '@/theme/tokens';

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
    <Screen>
      <ScreenHeader fallback="/dsa" title={`${t('unit')} ${unit.number}`} right={<View style={{ width: 46 }} />} />
      <View style={styles.body}>
        <View style={styles.hero}>
          <Icon name="trophy" size={30} color={colors.indigoInk} />
          <Txt variant="h1" color={colors.indigoInk}>{t('checkpoint')}</Txt>
          <Txt variant="body" color={colors.indigoInk}>{t('checkpointBody')}</Txt>
          <Txt variant="label" color={colors.indigoInk}>{`${solved} / ${problems.length} ${t('solved')}`}</Txt>
        </View>
        {problems.map((problem) => {
          const done = !!progress.solved[problem.id];
          return (
            <Pressable
              key={problem.id}
              accessibilityRole="button"
              accessibilityLabel={`${problem.title}. ${done ? t('solved') : t('notSolved')}`}
              onPress={() => router.push({ pathname: '/dsa/problem/[id]', params: { id: problem.id } })}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}>
              <View style={[styles.icon, done && { backgroundColor: colors.greenSoft }]}>
                <Icon name={done ? 'check' : 'code'} size={21} color={done ? colors.green : colors.ink} />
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: space.md, paddingHorizontal: space.gutter, paddingTop: space.md },
  hero: { gap: space.sm, padding: space.xl, borderRadius: radii.xl, backgroundColor: colors.lilac },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radii.lg, backgroundColor: colors.surface },
  icon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.peach },
});
