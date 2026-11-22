import { courses } from '@/data/courses';
import type { Course, LessonState, LessonSummary } from '@/types/course';
import type { Level } from '@/types/user';

import { findLessonContext, flatLessons } from './courseService';

const LEVELS = [
  { name: 'Beginner', min: 0 },
  { name: 'Learner', min: 500 },
  { name: 'Builder', min: 1200 },
  { name: 'Pro', min: 2500 },
];

export function levelFor(xp: number): Level {
  let index = 0;
  LEVELS.forEach((l, i) => {
    if (xp >= l.min) index = i;
  });
  const next = LEVELS[index + 1]?.min ?? null;
  return { name: LEVELS[index].name, index: index + 1, min: LEVELS[index].min, next };
}

/** 0–1 progress through the current level. */
export function levelProgress(xp: number): number {
  const level = levelFor(xp);
  if (level.next === null) return 1;
  return (xp - level.min) / (level.next - level.min);
}

export function courseProgress(course: Course, completed: Set<string>) {
  const lessons = flatLessons(course);
  const done = lessons.filter((l) => completed.has(l.id)).length;
  return { done, total: lessons.length, ratio: lessons.length ? done / lessons.length : 0 };
}

/** Lessons unlock in order: everything up to the first unfinished one is open. */
export function lessonStates(course: Course, completed: Set<string>): Record<string, LessonState> {
  const states: Record<string, LessonState> = {};
  let currentAssigned = false;
  for (const lesson of flatLessons(course)) {
    if (completed.has(lesson.id)) states[lesson.id] = 'completed';
    else if (!currentAssigned) {
      states[lesson.id] = 'current';
      currentAssigned = true;
    } else states[lesson.id] = 'locked';
  }
  return states;
}

export function nextLesson(course: Course, completed: Set<string>): LessonSummary | null {
  return flatLessons(course).find((l) => !completed.has(l.id)) ?? null;
}

/** The course the student is most invested in that still has lessons left. */
export function continueTarget(completed: Set<string>) {
  const ranked = courses
    .map((course) => ({ course, ...courseProgress(course, completed) }))
    .filter((c) => c.done < c.total)
    .sort((a, b) => b.done - a.done);
  const pick = ranked[0];
  if (!pick) return null;
  const lesson = nextLesson(pick.course, completed);
  return lesson ? { course: pick.course, lesson, ratio: pick.ratio } : null;
}

export function lessonsByCategory(completed: Set<string>) {
  return courses.map((course) => ({ course, ...courseProgress(course, completed) }));
}

export interface AchievementInput {
  completed: Set<string>;
  streak: number;
  labOpened: boolean;
  perfectQuiz: boolean;
}

/** Pure rules that decide which badges a student has earned. */
export function earnedAchievements(input: AchievementInput): string[] {
  const earned: string[] = [];
  if (input.completed.size > 0) earned.push('first-step');
  if (input.streak >= 5) earned.push('five-day-streak');
  if (input.labOpened) earned.push('explorer');
  const filesModule = courses[0].modules.find((m) => m.id === 'mfc-2');
  if (filesModule?.lessons.every((l) => input.completed.has(l.id))) earned.push('file-master');
  const linuxDone = [...input.completed].some((id) => {
    const ctx = findLessonContext(id);
    return ctx?.course.category === 'linux' || ctx?.module.id === 'mfc-4';
  });
  if (linuxDone) earned.push('linux-beginner');
  if (input.perfectQuiz) earned.push('quiz-whiz');
  if (courses.some((c) => flatLessons(c).every((l) => input.completed.has(l.id)))) {
    earned.push('course-complete');
  }
  return earned;
}
