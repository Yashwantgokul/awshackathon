import type { SqlData, SqlExercise, SqlLesson } from '@/types/sql';

type Draft = SqlExercise extends infer E ? (E extends unknown ? Omit<E, 'id'> : never) : never;

/** Gives each exercise a stable id from its lesson and position. */
export function lesson(id: string, title: string, summary: string, exercises: Draft[]): SqlLesson {
  return { id, title, summary, exercises: exercises.map((exercise, index) => ({ ...exercise, id: `${id}-e${index + 1}` }) as SqlExercise) };
}

/** Only the named tables from a dataset, so a problem shows just what it uses. */
export const pick = (data: SqlData, ...tables: string[]): SqlData => Object.fromEntries(tables.map((name) => [name, data[name] ?? []]));

export const STARTER = '-- Write your query below\nSELECT ';
