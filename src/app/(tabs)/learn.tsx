import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { EmptyState, LoadingBlocks } from '@/components/common/bits';
import { Grid } from '@/components/common/grid';
import { Icon } from '@/components/common/icon';
import { TabPage } from '@/components/common/tab-page';
import { Txt } from '@/components/common/txt';
import { CourseCard } from '@/components/courses/course-card';
import { useResource } from '@/hooks/use-resource';
import { useT } from '@/i18n/strings';
import { courseService, progressService } from '@/services';
import { flatLessons } from '@/services/mock/courseService';
import { useProgress } from '@/state/app-store';
import { colors, fonts, space } from '@/theme/tokens';

export default function LearnScreen() {
  const t = useT();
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
    <TabPage
      color={colors.orange}
      title={t('learnTitle')}
      subtitle={t('learnSubtitle')}
      sticker="gradCap"
      headerExtra={
        <>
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
        </>
      }>
        <Grid>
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
        </Grid>
    </TabPage>
  );
}

const styles = StyleSheet.create({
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

});

