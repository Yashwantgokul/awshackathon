import type { DsaLesson, Exercise, VisualFrame } from '@/types/dsa';

type Draft = Exercise extends infer E ? (E extends unknown ? Omit<E, 'id'> : never) : never;

/** Gives each exercise a stable id from its lesson and position. */
export function lesson(id: string, title: string, summary: string, exercises: Draft[]): DsaLesson {
  return { id, title, summary, exercises: exercises.map((exercise, index) => ({ ...exercise, id: `${id}-e${index + 1}` }) as Exercise) };
}

/** Repeatable pseudo-random integers, so hidden tests are the same on every device. */
export function seededInts(count: number, low: number, high: number, seed = 7) {
  const span = high - low + 1;
  const values = new Array<number>(count);
  let state = seed >>> 0;
  for (let i = 0; i < count; i += 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    values[i] = low + (state % span);
  }
  return values;
}

export function seededLetters(count: number, seed = 11, alphabet = 26) {
  return seededInts(count, 0, alphabet - 1, seed)
    .map((code) => String.fromCharCode(97 + code))
    .join('');
}

/** Stable Fisher-Yates shuffle of 1..count. */
export function seededPermutation(count: number, seed = 13) {
  const values = Array.from({ length: count }, (_, index) => index + 1);
  const picks = seededInts(count, 0, 2147483646, seed);
  for (let i = count - 1; i > 0; i -= 1) {
    const j = picks[i] % (i + 1);
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

export function scanFrames(values: (number | string)[], describe: (value: string, index: number) => string): VisualFrame[] {
  const cells = values.map(String);
  return cells.map((value, index) => ({
    cells,
    active: [index],
    done: cells.map((_, i) => i).slice(0, index),
    note: describe(value, index),
  }));
}

export const COMPLEXITY = ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'];
export const SPACE = ['O(1)', 'O(n)', 'O(n²)'];
