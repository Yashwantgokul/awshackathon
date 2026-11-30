import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/common/bits';
import { ScreenHeader } from '@/components/common/header';
import { Row, RowGroup } from '@/components/common/rows';
import { Screen } from '@/components/common/screen';
import { useAppStore } from '@/state/app-store';
import { colors, space } from '@/theme/tokens';
import { earnedCertificates, type Certificate } from '@/utils/certificate';

/** Every certificate earned so far, so older ones can be downloaded again. */
export default function CertificatesScreen() {
  const { state } = useAppStore();
  const all = useMemo(() => earnedCertificates(state), [state]);

  const group = (title: string, items: Certificate[]) =>
    items.length > 0 && (
      <RowGroup title={title}>
        {items.map((c) => (
          <Row
            key={`${c.kind}-${c.id}`}
            icon="file"
            label={c.title}
            detail={c.detail}
            bubble={c.kind === 'course' ? colors.yellowSoft : colors.lilacSoft}
            tint={c.kind === 'course' ? '#8A6A12' : colors.violetDeep}
            onPress={() => router.push({ pathname: '/certificate', params: c.kind === 'course' ? { course: c.id } : { lesson: c.id } })}
          />
        ))}
      </RowGroup>
    );

  return (
    <Screen>
      <ScreenHeader title="My certificates" fallback="/profile" right={<View style={{ width: 46 }} />} />
      {all.length ? (
        <View style={styles.page}>
          {group('Courses', all.filter((c) => c.kind === 'course'))}
          {group('Lessons', all.filter((c) => c.kind === 'lesson'))}
        </View>
      ) : (
        <EmptyState icon="file" title="No certificates yet" body="Finish a lab or a whole course to earn your first one." action="Browse courses" onAction={() => router.push('/learn')} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.xl },
});
