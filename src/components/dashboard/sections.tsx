import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { CourseArt } from '@/components/common/art';
import { Sparkles } from '@/components/common/brand';
import { Sticker } from '@/components/common/sticker';
import { Icon, type IconName } from '@/components/common/icon';
import { ProgressBar, ProgressRing } from '@/components/common/progress';
import { Txt } from '@/components/common/txt';
import { colors, radii, space } from '@/theme/tokens';
import type { Course, LessonSummary } from '@/types/course';
import type { ActivityItem, Level } from '@/types/user';
import { lastSevenDays, timeAgo } from '@/utils/format';

/* ---------- Streak strip ---------- */

export function StreakStrip({
  streak,
  xp,
  level,
  levelRatio,
  weekly,
}: {
  streak: number;
  xp: number;
  level: Level;
  levelRatio: number;
  weekly: number[];
}) {
  const days = lastSevenDays();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${streak} day streak, ${xp} XP, ${level.name} level. Open progress.`}
      onPress={() => router.navigate('/progress')}
      style={styles.strip}>
      <View style={styles.stripStats}>
        <View style={styles.stat}>
          <Sticker name="flame" width={36} style={styles.statSticker} />
          <Txt variant="h3" color={colors.white}>
            {streak}
          </Txt>
          <Txt variant="small" color={colors.subtle} style={styles.statLabel}>
            day streak
          </Txt>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <View style={[styles.statIcon, { backgroundColor: '#4A4320' }]}>
            <Icon name="bolt" size={17} color={colors.yellow} />
          </View>
          <Txt variant="h3" color={colors.white}>
            {xp}
          </Txt>
          <Txt variant="small" color={colors.subtle} style={styles.statLabel}>
            total XP
          </Txt>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <ProgressRing size={36} ratio={levelRatio} stroke={3} color={colors.lavender} track={colors.slate}>
            <Txt variant="label" color={colors.white} style={{ fontSize: 12 }}>
              {level.index}
            </Txt>
          </ProgressRing>
          <Txt variant="h3" color={colors.white} numberOfLines={1}>
            {level.name}
          </Txt>
          <Txt variant="small" color={colors.subtle} style={styles.statLabel} numberOfLines={1}>
            {level.next ? `${level.next - xp} XP to go` : 'Top level'}
          </Txt>
        </View>
      </View>
      <View style={styles.week}>
        {weekly.map((m, i) => {
          const today = i === weekly.length - 1;
          return (
            <View key={i} style={styles.weekDay}>
              <View
                style={[
                  styles.weekDot,
                  m > 0 && { backgroundColor: colors.orange },
                  today && m === 0 && { borderColor: colors.orange, borderWidth: 1.5 },
                ]}>
                {m > 0 && <Icon name="check" size={11} color={colors.ink} strokeWidth={3} />}
              </View>
              <Txt variant="small" color={today ? colors.white : colors.subtle} style={styles.weekLabel}>
                {days[i].slice(0, 2)}
              </Txt>
            </View>
          );
        })}
      </View>
    </Pressable>
  );
}

/* ---------- Continue learning hero ---------- */

export function ContinueCard({
  course,
  lesson,
  moduleTitle,
  ratio,
  label,
}: {
  course: Course;
  lesson: LessonSummary;
  moduleTitle: string;
  ratio: number;
  label: string;
}) {
  const open = () => router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } });
  return (
    <View style={{ paddingBottom: 12 }}>
      <View style={styles.heroShadow} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${lesson.title}, ${course.title}`}
        onPress={open}
        style={styles.hero}>
        <Sparkles width={354} height={270} />
        <View style={styles.heroArt}>
          <CourseArt kind={course.art} width={150} />
        </View>
        <View style={{ gap: 8, maxWidth: '72%' }}>
          <View style={styles.heroKicker}>
            <Txt variant="kicker" color={colors.white}>
              {course.title.toUpperCase()}
            </Txt>
          </View>
          <Txt variant="display" color={colors.white} style={{ fontSize: 28, lineHeight: 32 }}>
            {lesson.title}
          </Txt>
          <Txt variant="small" color="#EFEEFF">
            {moduleTitle} · {lesson.minutes} min
          </Txt>
        </View>
        <View style={{ gap: 14, marginTop: 18 }}>
          <View style={{ gap: 6 }}>
            <View style={styles.rowBetween}>
              <Txt variant="small" color="#EFEEFF">
                Course progress
              </Txt>
              <Txt variant="label" color={colors.white}>
                {Math.round(ratio * 100)}%
              </Txt>
            </View>
            <ProgressBar ratio={ratio} color={colors.white} track="rgba(255,255,255,0.22)" height={6} />
          </View>
          <View style={styles.heroCta}>
            <ProgressRing size={64} ratio={0.72} color={colors.white}>
              <View style={styles.heroGo}>
                <Icon name="arrowRight" size={20} color={colors.white} strokeWidth={2.2} />
              </View>
            </ProgressRing>
            <Txt variant="h3" color={colors.white}>
              {label}
            </Txt>
          </View>
        </View>
      </Pressable>
    </View>
  );
}

/* ---------- Quick actions ---------- */

type Action = { label: string; icon: IconName; bg: string; border: string; blob: string; bubble: string; onPress: () => void };

export function QuickActions({ actions }: { actions: Action[] }) {
  return (
    <View style={styles.actions}>
      {actions.map((a) => (
        <Pressable
          key={a.label}
          accessibilityRole="button"
          accessibilityLabel={a.label}
          onPress={a.onPress}
          style={({ pressed }) => [
            styles.action,
            { backgroundColor: a.bg, borderColor: a.border, opacity: pressed ? 0.85 : 1 },
          ]}>
          <Svg width="110" height="90" viewBox="0 0 110 90" style={styles.blob} pointerEvents="none">
            <Path d="M0 0H92C74 2 66 14 58 30C48 50 30 58 0 64Z" fill={a.blob} />
          </Svg>
          <View style={[styles.actionIcon, { backgroundColor: a.bubble }]}>
            <Icon name={a.icon} size={20} color={colors.ink} strokeWidth={2} />
          </View>
          <Txt variant="label" style={{ lineHeight: 17 }} numberOfLines={2}>
            {a.label}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}

/* ---------- Daily challenge ---------- */

export function DailyChallenge({
  title,
  body,
  reward,
  done,
  onPress,
  heading,
}: {
  title: string;
  body: string;
  reward: number;
  done: boolean;
  onPress: () => void;
  heading: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${heading}: ${title}. ${done ? 'Completed' : `Reward ${reward} XP`}`}
      onPress={onPress}
      style={styles.challenge}>
      <View style={styles.challengeBadge}>
        <View style={styles.challengeStar}>
          <Icon name={done ? 'check' : 'star'} size={18} color={done ? colors.ink : colors.white} strokeWidth={3} />
        </View>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="kicker" color={colors.orangeDeep}>
          {heading.toUpperCase()}
        </Txt>
        <Txt variant="title">{title}</Txt>
        <Txt variant="small" color={colors.muted} numberOfLines={2}>
          {body}
        </Txt>
      </View>
      <View style={[styles.reward, done && { backgroundColor: colors.greenSoft }]}>
        <Txt variant="label" color={done ? colors.green : colors.ink} style={{ fontSize: 12 }}>
          {done ? 'Done' : `+${reward} XP`}
        </Txt>
      </View>
    </Pressable>
  );
}

/* ---------- Recent activity ---------- */

const activityLook: Record<ActivityItem['kind'], { icon: IconName; bg: string; fg: string }> = {
  lesson: { icon: 'check', bg: colors.greenSoft, fg: colors.green },
  quiz: { icon: 'target', bg: colors.lilacSoft, fg: colors.violetDeep },
  achievement: { icon: 'trophy', bg: colors.yellowSoft, fg: '#8A6A12' },
  lab: { icon: 'monitor', bg: colors.peach, fg: colors.orangeDeep },
  rca: { icon: 'search', bg: colors.redSoft, fg: colors.red },
};

export function ActivityList({ items }: { items: ActivityItem[] }) {
  if (items.length === 0) {
    return (
      <View style={[styles.activity, { padding: 16 }]}>
        <Txt variant="small" color={colors.muted}>
          Nothing here yet. Finish your first lesson and it will show up.
        </Txt>
      </View>
    );
  }
  return (
    <View style={styles.activity}>
      {items.map((item, i) => {
        const look = activityLook[item.kind] ?? activityLook.lesson;
        return (
          <View key={`${item.id}-${i}`} style={[styles.activityRow, i > 0 && styles.activityBorder]}>
            <View style={[styles.activityIcon, { backgroundColor: look.bg }]}>
              <Icon name={look.icon} size={17} color={look.fg} strokeWidth={2.2} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt variant="bodyStrong" numberOfLines={1}>
                {item.title}
              </Txt>
              <Txt variant="small" color={colors.muted} numberOfLines={1}>
                {item.detail}
              </Txt>
            </View>
            <Txt variant="small" color={colors.subtle} style={{ fontSize: 11.5 }}>
              {timeAgo(item.at)}
            </Txt>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  strip: { backgroundColor: colors.graphite, borderRadius: radii.xl, padding: space.lg, gap: space.lg },
  stripStats: { flexDirection: 'row', alignItems: 'center' },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statSticker: { marginBottom: 0 },
  statIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  statLabel: { fontSize: 11, lineHeight: 14 },
  divider: { width: 1, height: 56, backgroundColor: colors.slate },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  weekDay: { alignItems: 'center', gap: 5 },
  weekDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.slate,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekLabel: { fontSize: 10.5, lineHeight: 13 },
  heroShadow: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 0,
    height: 80,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    backgroundColor: colors.violetDeep,
    transform: [{ rotate: '-1.6deg' }],
  },
  hero: {
    borderRadius: radii.xxl,
    backgroundColor: colors.violet,
    paddingTop: 26,
    paddingBottom: 18,
    paddingHorizontal: 20,
    overflow: 'hidden',
  },
  heroArt: { position: 'absolute', right: -28, top: 40, transform: [{ rotate: '10deg' }], opacity: 0.95 },
  heroKicker: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(30,30,34,0.28)',
    paddingHorizontal: 10,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
  },
  heroCta: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroGo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { flexDirection: 'row', gap: 10 },
  action: {
    flex: 1,
    height: 124,
    borderRadius: 26,
    borderWidth: 1.5,
    padding: 12,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  blob: { position: 'absolute', left: 0, top: 0 },
  actionIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  challenge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
  },
  challengeBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.yellowSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  challengeStar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reward: {
    paddingHorizontal: 10,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.white,
    justifyContent: 'center',
  },
  activity: { borderRadius: radii.lg, borderWidth: 1.5, borderColor: colors.surface, paddingHorizontal: 14 },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  activityBorder: { borderTopWidth: 1, borderTopColor: colors.surface },
  activityIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
