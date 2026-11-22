import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { colors, radii } from '@/theme/tokens';
import type { CourseModule, LessonState, LessonSummary } from '@/types/course';

const kindLabel: Record<LessonSummary['kind'], string | null> = { read: null, lab: 'Virtual lab', quiz: 'Quiz' };
const XP: Record<LessonSummary['kind'], number> = { read: 30, quiz: 40, lab: 50 };

/** Chunky right-hand status: Done, the XP up for grabs, or a mystery lock. */
function StatusPill({ state, xp }: { state: LessonState; xp: number }) {
  if (state === 'completed') {
    return (
      <View style={[styles.pill, styles.pillDone]}>
        <Txt variant="label" style={styles.pillText}>
          Done!
        </Txt>
      </View>
    );
  }
  if (state === 'current') {
    return (
      <View style={[styles.pill, styles.pillXp]}>
        <Txt variant="label" style={styles.pillText}>
          +{xp} XP
        </Txt>
      </View>
    );
  }
  return (
    <View style={[styles.pill, styles.pillLocked]}>
      <Txt variant="label" color={colors.subtle} style={styles.pillText}>
        ???
      </Txt>
    </View>
  );
}

function StateMark({ state }: { state: LessonState }) {
  if (state === 'completed') {
    return (
      <View style={[styles.mark, { backgroundColor: colors.green }]}>
        <Icon name="check" size={14} color={colors.white} strokeWidth={3} />
      </View>
    );
  }
  if (state === 'current') {
    return (
      <View style={[styles.mark, { backgroundColor: colors.orange }]}>
        <Icon name="play" size={12} color={colors.ink} strokeWidth={0} />
      </View>
    );
  }
  return (
    <View style={[styles.mark, { backgroundColor: colors.surfaceAlt }]}>
      <Icon name="lock" size={13} color={colors.subtle} strokeWidth={2} />
    </View>
  );
}

type Props = {
  modules: CourseModule[];
  states: Record<string, LessonState>;
  onOpen: (lesson: LessonSummary) => void;
  onLocked: (lesson: LessonSummary) => void;
};

/** Expandable module list with clear completed / current / locked lesson states. */
export function ModuleList({ modules, states, onOpen, onLocked }: Props) {
  const currentModule = modules.find((m) => m.lessons.some((l) => states[l.id] === 'current'))?.id;
  const [open, setOpen] = useState<Set<string>>(new Set(currentModule ? [currentModule] : [modules[0]?.id]));

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <View style={{ gap: 10 }}>
      {modules.map((module, mi) => {
        const done = module.lessons.filter((l) => states[l.id] === 'completed').length;
        const expanded = open.has(module.id);
        const complete = done === module.lessons.length;
        return (
          <View key={module.id} style={[styles.module, expanded && styles.moduleOpen]}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityLabel={`Module ${mi + 1}, ${module.title}, ${done} of ${module.lessons.length} done`}
              onPress={() => toggle(module.id)}
              style={styles.moduleHead}>
              <View style={[styles.moduleIndex, complete && { backgroundColor: colors.green }]}>
                {complete ? (
                  <Icon name="check" size={16} color={colors.white} strokeWidth={2.6} />
                ) : (
                  <Txt variant="label" color={colors.white}>
                    {mi + 1}
                  </Txt>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Txt variant="kicker" color={colors.muted}>
                  MODULE {mi + 1}
                </Txt>
                <Txt variant="title" numberOfLines={2}>
                  {module.title}
                </Txt>
              </View>
              <Txt variant="small" color={colors.muted}>
                {done}/{module.lessons.length}
              </Txt>
              <View style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}>
                <Icon name="chevronDown" size={16} color={colors.ink} strokeWidth={2.2} />
              </View>
            </Pressable>

            {expanded && (
              <View style={styles.lessons}>
                {module.lessons.map((lesson) => {
                  const state = states[lesson.id];
                  const tag = kindLabel[lesson.kind];
                  const locked = state === 'locked';
                  return (
                    <Pressable
                      key={lesson.id}
                      accessibilityRole="button"
                      accessibilityLabel={`${lesson.title}, ${state}${tag ? `, ${tag}` : ''}`}
                      onPress={() => (locked ? onLocked(lesson) : onOpen(lesson))}
                      style={({ pressed }) => [
                        styles.lesson,
                        state === 'current' && styles.lessonCurrent,
                        pressed && { opacity: 0.75 },
                      ]}>
                      <StateMark state={state} />
                      <View style={{ flex: 1 }}>
                        <Txt variant="bodyStrong" color={locked ? colors.subtle : colors.ink} numberOfLines={2}>
                          {lesson.title}
                        </Txt>
                        <Txt variant="small" color={colors.muted} style={{ fontSize: 12 }}>
                          {lesson.minutes} min{tag ? ` · ${tag}` : ''}
                        </Txt>
                      </View>
                      <StatusPill state={state} xp={XP[lesson.kind]} />
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  module: { borderRadius: radii.lg, backgroundColor: colors.surface, overflow: 'hidden' },
  moduleOpen: { backgroundColor: colors.surface },
  moduleHead: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, minHeight: 64 },
  moduleIndex: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessons: { paddingHorizontal: 8, paddingBottom: 8, gap: 4 },
  lesson: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: radii.md,
    minHeight: 56,
  },
  lessonCurrent: { backgroundColor: colors.white },
  mark: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  pill: {
    minWidth: 74,
    height: 34,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderBottomWidth: 4,
  },
  pillText: { fontSize: 12.5 },
  pillDone: { backgroundColor: colors.white, borderColor: colors.ink },
  pillXp: { backgroundColor: colors.yellow, borderColor: colors.ink },
  pillLocked: { backgroundColor: colors.surface, borderColor: colors.hairline, borderStyle: 'dashed', borderBottomWidth: 1.5 },
});

