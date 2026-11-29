import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { EmptyState, LoadingBlocks } from '@/components/common/bits';
import { Icon } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Sticker } from '@/components/common/sticker';
import { Txt } from '@/components/common/txt';
import { CourseCard } from '@/components/courses/course-card';
import { useResource } from '@/hooks/use-resource';
import { useT } from '@/i18n/strings';
import { courseService, progressService } from '@/services';
import { flatLessons } from '@/services/mock/courseService';
import { useProgress } from '@/state/app-store';
import { colors, fonts, space, TAB_BAR_HEIGHT } from '@/theme/tokens';

export default function LearnScreen() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { completed } = useProgress();
  const { data: courses, loading, error, reload } = useResource(() => courseService.listCourses(), []);
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const entries = useMemo(
    () =>
      (courses ?? []).filter(
        (c) => !q || c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || flatLessons(c).some((l) => l.title.toLowerCase().includes(q)),
      ),
    [courses, q],
  );

  const totalLessons = (courses ?? []).reduce((n, c) => n + flatLessons(c).length, 0);

  return (
    <Screen edgeToEdge background={colors.orange} statusBar="dark" contentStyle={{ flexGrow: 1, paddingBottom: 0 }}>
      <View style={[styles.header, { paddingTop: insets.top + space.lg }]}>
        <Svg width="390" height="300" viewBox="0 0 390 300" style={styles.headerDeco} pointerEvents="none">
          <Path
            d="M150 0c10 60 60 90 20 150s30 120 80 160"
            fill="none"
            stroke={colors.ink}
            strokeWidth="1.2"
            strokeDasharray="5 6"
            opacity=".35"
          />
          <Circle cx="310" cy="60" r="2.5" fill={colors.white} />
        </Svg>
        <Sticker name="gradCap" width={150} rotate={-8} style={[styles.cap, { top: insets.top + 6 }]} />
        <Txt variant="display" style={{ fontSize: 40, lineHeight: 44 }}>
          {t('learnTitle')}
        </Txt>
        <Txt variant="body" color="#4A2A16" style={{ maxWidth: 190 }}>
          {t('learnSubtitle')}
        </Txt>
        <View style={styles.stats}>
          <View style={[styles.statPill, { backgroundColor: colors.charcoal }]}>
            <Icon name="book" size={16} color={colors.white} />
            <Txt variant="label" color={colors.white}>
              {(courses ?? []).length} courses
            </Txt>
          </View>
          <View style={[styles.statPill, { backgroundColor: colors.orangeSoft, flexGrow: 1 }]}>
            <Icon name="list" size={16} color={colors.ink} />
            <Txt variant="label">{totalLessons} lessons</Txt>
          </View>
        </View>
        <View style={styles.search}>
          <Icon name="search" size={18} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('searchCourses')}
            placeholderTextColor={colors.subtle}
            style={styles.input}
            returnKeyType="search"
            accessibilityLabel={t('searchCourses')}
          />
          {query.length > 0 && (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')} hitSlop={10}>
              <Icon name="close" size={16} color={colors.muted} strokeWidth={2.2} />
            </Pressable>
          )}
        </View>
      </View>

      <View style={[styles.sheet, { paddingBottom: TAB_BAR_HEIGHT + Math.max(insets.bottom, space.md) + space.xxl }]}>
        <View style={[styles.inset, { gap: 14 }]}>
          {loading && !courses ? (
            <LoadingBlocks />
          ) : error ? (
            <EmptyState
              icon="wifi"
              title="Courses did not load"
              body="Something went wrong while loading courses."
              action="Try again"
              onAction={reload}
            />
          ) : entries.length === 0 ? (
            <EmptyState
              icon="search"
              sticker="pipDetective"
              title="No courses found"
              body={`Nothing matches "${query}". Try a shorter word, like "file".`}
              action="Clear search"
              onAction={() => {
                setQuery('');
              }}
            />
          ) : (
            entries.map((course) => (
              <CourseCard key={course.id} course={course} ratio={progressService.courseProgress(course, completed).ratio} />
            ))
          )}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space.gutter, paddingBottom: 30, gap: space.md },
  headerDeco: { position: 'absolute', left: 0, top: 0 },
  cap: { position: 'absolute', right: 6 },
  stats: { flexDirection: 'row', gap: 10, marginTop: space.xs },
  statPill: {
    height: 46,
    paddingHorizontal: 18,
    borderRadius: 23,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  search: {
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    gap: 10,
  },
  input: { flex: 1, fontFamily: fonts.medium, fontSize: 14.5, color: colors.ink, height: '100%' },
  sheet: {
    flexGrow: 1,
    backgroundColor: colors.white,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    paddingTop: 18,
    gap: 14,
    minHeight: 500,
  },
  inset: { paddingHorizontal: 14 },
});

