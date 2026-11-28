import { useEffect } from 'react';

import { progressService } from '@/services';
import { findLessonContext } from '@/services/mock/courseService';
import { useAppStore, useProgress } from '@/state/app-store';

import { heatmapGrid } from './data';
import { syncWidgets } from './sync';

/** Renders nothing. Keeps the home screen widgets in step with the student's progress. */
export function WidgetSync() {
  const { state } = useAppStore();
  const { completed, xp, streak, level, rank, coins } = useProgress();
  const target = progressService.continueTarget(completed);
  const context = target ? findLessonContext(target.lesson.id) : null;
  const progress = target ? progressService.courseProgress(target.course, completed) : null;

  const lesson = target?.lesson.title ?? 'Pick a lesson';
  const course = context ? `${target?.course.title} · ${context.module.title}` : (target?.course.title ?? 'Uptime');
  const done = progress?.done ?? 0;
  const total = progress?.total ?? 0;
  const levelName = level.name;
  const toNext = level.next ? level.next - xp : 0;

  const { grid, active, hours } = heatmapGrid(state.history);
  const name = state.profile.name || 'Student';
  const initial = name.trim().charAt(0).toUpperCase() || 'S';
  const rankName = rank.name;
  const badges = state.unlocked.length;

  useEffect(() => {
    syncWidgets({
      streak, xp, level: levelName, toNext, lesson, course, done, total,
      grid, active, hours,
      name, initial, rank: rankName, badges, coins,
    });
  }, [streak, xp, levelName, toNext, lesson, course, done, total, grid, active, hours, name, initial, rankName, badges, coins]);

  return null;
}
