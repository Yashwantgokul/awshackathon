import { router, type Href } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Image } from 'expo-image';

import { CourseArt } from '@/components/common/art';
import { labArt, labArtFor } from '@/components/common/lab-art';
import { Icon } from '@/components/common/icon';
import { ProgressRing } from '@/components/common/progress';
import { Txt } from '@/components/common/txt';
import { labSubjects } from '@/data/lab-subjects';
import { dsaUnits } from '@/data/dsa';
import { sqlStepCount } from '@/data/sql';
import { designScenarios, systemDesignScenarios } from '@/data/design-scenarios';
import { huntLevels } from '@/data/hunt-levels';
import { rcaCases } from '@/data/rca-cases';
import { useDsaProgress } from '@/services/mock/dsaProgressStore';
import { useSqlProgress } from '@/services/mock/sqlProgressStore';
import { useAppStore } from '@/state/app-store';
import { colors, radii, tones, type Tone } from '@/theme/tokens';
import type { ArtKind, CategoryId, Difficulty } from '@/types/course';

/** A practice path (DSA Quest, Key Hunt, RCA Arena, Design Lab) shown beside courses in Learn. */
export interface PracticePath {
  id: string;
  category: CategoryId;
  kicker: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  tone: Tone;
  art: ArtKind;
  /** e.g. "12 problems". */
  unit: string;
  total: number;
  done: number;
  href: Href;
}

/** Progress for every practice path, read from the same stores the screens use. */
export function usePracticePaths(): PracticePath[] {
  const { state } = useAppStore();
  const dsa = useDsaProgress();
  const sql = useSqlProgress();
  return useMemo(() => {
    const dsaTotal = dsaUnits.reduce((n, u) => n + u.nodes.length, 0);
    return [
      {
        id: 'dsa-quest',
        category: 'dsa',
        kicker: 'PATH · CODE IN THE APP',
        title: 'DSA Quest',
        description: 'Learn data structures by solving problems, one unit at a time, with a code editor built in.',
        difficulty: 'Beginner',
        tone: 'orange',
        art: 'dsa',
        unit: `${dsaTotal} steps`,
        total: dsaTotal,
        done: Object.keys(dsa.nodes).length,
        href: '/dsa',
      },
      {
        id: 'sql-quest',
        category: 'dsa',
        kicker: 'PATH · REAL SQLITE IN THE APP',
        title: 'SQL Quest',
        description: 'Learn SQL by querying real tables, from SELECT to joins, with instant result checks.',
        difficulty: 'Beginner',
        tone: 'violet',
        art: 'database',
        unit: `${sqlStepCount} steps`,
        total: sqlStepCount,
        done: Object.keys(sql.nodes).length,
        href: '/sql',
      },
      {
        id: 'key-hunt',
        category: 'linux',
        kicker: 'LINUX WARGAME',
        title: 'Kurinji Key Hunt',
        description: 'Unlock every locked room with Linux commands. Find the key, move to the next.',
        difficulty: 'Beginner',
        tone: 'lilac',
        art: 'key',
        unit: `${huntLevels.length} rooms`,
        total: huntLevels.length,
        done: Object.keys(state.hunt.cleared).length,
        href: '/hunt',
      },
      {
        id: 'rca-arena',
        category: 'ops',
        kicker: 'COMPETITIVE · INCIDENTS',
        title: 'RCA Arena',
        description: 'Live incidents, real clues. Find the root cause and the fix before the clock runs out.',
        difficulty: 'Intermediate',
        tone: 'green',
        art: 'incident',
        unit: `${rcaCases.length} incidents`,
        total: rcaCases.length,
        done: Object.keys(state.rca.played).length,
        href: '/rca',
      },
      {
        id: 'design-lab',
        category: 'design',
        kicker: 'REAL LOAD TESTS',
        title: 'System Design Lab',
        description: 'Deploy your design, load-test it and watch the real p95 latency and cost.',
        difficulty: 'Advanced',
        tone: 'yellow',
        art: 'architecture',
        unit: `${systemDesignScenarios.length} scenarios`,
        total: systemDesignScenarios.length,
        done: systemDesignScenarios.filter((scenario) => state.design.passed?.[scenario.id]).length,
        href: '/design',
      },
    ] satisfies PracticePath[];
  }, [dsa.nodes, sql.nodes, state.hunt.cleared, state.rca.played, state.design.passed]);
}

const subjectLook = {
  cn: { tone: 'violet', art: 'network', kicker: 'CORE SUBJECT · NETWORKS', difficulty: 'Intermediate' },
  dbms: { tone: 'green', art: 'database', kicker: 'CORE SUBJECT · DATABASES', difficulty: 'Intermediate' },
  os: { tone: 'orange', art: 'os', kicker: 'CORE SUBJECT · SYSTEMS', difficulty: 'Intermediate' },
} as const;

/** The core-subject labs as practice paths, so they use the same card as every other challenge. */
export function useSubjectPaths(): PracticePath[] {
  const { state } = useAppStore();
  return useMemo(
    () =>
      labSubjects.map(({ id, title, detail }) => {
        const scenarios = designScenarios.filter((s) => s.subject === id);
        const look = subjectLook[id];
        return {
          id: `subject-${id}`,
          category: 'design',
          kicker: look.kicker,
          title: `${title} Lab`,
          description: detail,
          difficulty: look.difficulty,
          tone: look.tone,
          art: look.art,
          unit: `${scenarios.length} scenarios`,
          total: scenarios.length,
          done: scenarios.filter((s) => state.design.passed?.[s.id]).length,
          href: { pathname: '/subject-labs/[subject]', params: { subject: id } },
        } satisfies PracticePath;
      }),
    [state.design.passed],
  );
}

/** Big card in the same style as a course card, so practice reads as part of the learning path. */
export function PracticeCard({ path }: { path: PracticePath }) {
  const tone = tones[path.tone];
  const ratio = path.total ? Math.min(1, path.done / path.total) : 0;
  const pct = Math.round(ratio * 100);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${path.title}. ${path.difficulty}. ${path.done} of ${path.total} ${path.unit}. ${pct}% complete.`}
      onPress={() => router.push(path.href)}
      style={({ pressed }) => [styles.card, { backgroundColor: tone.bg, opacity: pressed ? 0.94 : 1 }]}>
      <Svg width="220" height="196" viewBox="0 0 220 196" style={styles.deco} pointerEvents="none">
        <Path d="M40 196c20-60 80-40 90-100s60-60 90-40" fill="none" stroke={tone.line} strokeWidth="2" />
        <Circle cx="150" cy="120" r="34" fill="none" stroke={tone.line} strokeWidth="2" />
      </Svg>
      <View style={styles.art}>
        {labArtFor[path.id] ? (
          <Image source={labArt[labArtFor[path.id]]} contentFit="contain" accessible={false} style={styles.sticker} />
        ) : (
          <CourseArt kind={path.art} width={128} />
        )}
      </View>

      <View style={{ gap: 4, maxWidth: 210 }}>
        <Txt variant="kicker" color={tone.accent === colors.charcoal ? tone.sub : tone.accent}>
          {path.kicker}
        </Txt>
        <Txt variant="h3" color={tone.fg} style={{ fontSize: 17, lineHeight: 21.5 }} numberOfLines={2}>
          {path.title}
        </Txt>
        <Txt variant="small" color={tone.sub} numberOfLines={2}>
          {path.description}
        </Txt>
      </View>

      <View style={styles.footer}>
        <View style={styles.meta}>
          <View style={[styles.metaChip, { backgroundColor: tone.chip }]}>
            <Txt variant="small" color={colors.white} style={styles.metaText}>
              {path.difficulty}
            </Txt>
          </View>
          <View style={styles.metaLine}>
            <Icon name="target" size={13} color={tone.fg} strokeWidth={2} />
            <Txt variant="small" color={tone.fg} style={styles.metaText}>
              {path.done}/{path.total} {path.unit.replace(/^\d+\s/, '')}
            </Txt>
          </View>
        </View>
        <ProgressRing size={64} ratio={ratio} color={tone.fg === colors.white ? colors.orange : colors.ink} label={`${pct}% complete`}>
          <View style={styles.go}>
            <Icon name="arrowRight" size={18} color={colors.ink} strokeWidth={2.2} />
          </View>
        </ProgressRing>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radii.xl, padding: 18, minHeight: 214, justifyContent: 'space-between', overflow: 'hidden', gap: 14 },
  deco: { position: 'absolute', right: 0, top: 0 },
  art: { position: 'absolute', right: 0, top: 6, transform: [{ rotate: '6deg' }] },
  sticker: { width: 120, height: 120 },
  footer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 },
  meta: { gap: 8, flexShrink: 1 },
  metaChip: { alignSelf: 'flex-start', paddingHorizontal: 10, height: 24, borderRadius: 12, justifyContent: 'center' },
  metaLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 12, fontFamily: 'PlusJakartaSans_600SemiBold' },
  go: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
});
