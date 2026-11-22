import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { CourseArt } from '@/components/common/art';
import { Icon } from '@/components/common/icon';
import { ProgressRing } from '@/components/common/progress';
import { Txt } from '@/components/common/txt';
import { courseMinutes, flatLessons } from '@/services/mock/courseService';
import { colors, radii, tones } from '@/theme/tokens';
import type { Course } from '@/types/course';
import { formatMinutes } from '@/utils/format';

type Props = { course: Course; ratio: number; compact?: boolean };

/**
 * Course card in the template's "Geometry in action" style: tinted card,
 * kicker, bold title and a progress-ring arrow button in the corner.
 */
export function CourseCard({ course, ratio, compact }: Props) {
  const tone = tones[course.tone];
  const lessons = flatLessons(course).length;
  const open = () => router.push({ pathname: '/course/[id]', params: { id: course.id } });
  const pct = Math.round(ratio * 100);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${course.title}. ${course.difficulty}. ${lessons} lessons. ${pct}% complete.`}
      onPress={open}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: tone.bg, opacity: pressed ? 0.94 : 1 },
        compact && styles.compact,
      ]}>
      <Svg width="220" height="196" viewBox="0 0 220 196" style={styles.deco} pointerEvents="none">
        <Path d="M40 196c20-60 80-40 90-100s60-60 90-40" fill="none" stroke={tone.line} strokeWidth="2" />
        <Circle cx="150" cy="120" r="34" fill="none" stroke={tone.line} strokeWidth="2" />
      </Svg>
      <View style={styles.art}>
        <CourseArt kind={course.art} width={compact ? 108 : 128} />
      </View>

      <View style={{ gap: 4, maxWidth: compact ? 170 : 210 }}>
        <Txt variant="kicker" color={tone.accent === colors.charcoal ? tone.sub : tone.accent}>
          {course.kicker}
        </Txt>
        <Txt variant="h3" color={tone.fg} style={{ fontSize: 17, lineHeight: 21.5 }} numberOfLines={2}>
          {course.title}
        </Txt>
        {!compact && (
          <Txt variant="small" color={tone.sub} numberOfLines={2}>
            {course.description}
          </Txt>
        )}
      </View>

      <View style={styles.footer}>
        <View style={styles.meta}>
          <View style={[styles.metaChip, { backgroundColor: tone.chip }]}>
            <Txt variant="small" color={colors.white} style={styles.metaText}>
              {course.difficulty}
            </Txt>
          </View>
          <View style={styles.metaLine}>
            <Icon name="book" size={13} color={tone.fg} strokeWidth={2} />
            <Txt variant="small" color={tone.fg} style={styles.metaText}>
              {lessons}
            </Txt>
            <Icon name="clock" size={13} color={tone.fg} strokeWidth={2} />
            <Txt variant="small" color={tone.fg} style={styles.metaText}>
              {formatMinutes(courseMinutes(course))}
            </Txt>
          </View>
        </View>
        <ProgressRing
          size={64}
          ratio={ratio}
          color={tone.fg === colors.white ? colors.orange : colors.ink}
          label={`${pct}% complete`}>
          <View style={styles.go}>
            <Icon name="arrowRight" size={18} color={colors.ink} strokeWidth={2.2} />
          </View>
        </ProgressRing>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    padding: 18,
    minHeight: 214,
    justifyContent: 'space-between',
    overflow: 'hidden',
    gap: 14,
  },
  compact: { width: 262, minHeight: 196 },
  deco: { position: 'absolute', right: 0, top: 0 },
  art: { position: 'absolute', right: -6, top: 8, transform: [{ rotate: '6deg' }] },
  footer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 },
  meta: { gap: 8, flexShrink: 1 },
  metaChip: { alignSelf: 'flex-start', paddingHorizontal: 10, height: 24, borderRadius: 12, justifyContent: 'center' },
  metaLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 12, fontFamily: 'PlusJakartaSans_600SemiBold' },
  go: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
