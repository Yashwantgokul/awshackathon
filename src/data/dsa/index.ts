import type { DsaLesson, DsaProblem, Exercise, PathNodeDef, UnitDef, VisualFrame } from '@/types/dsa';

import { scanFrames } from './helpers';
import { unit1Lessons, unit1Problems } from './unit-1';
import { unit2Lessons, unit2Problems } from './unit-2';
import { unit3Lessons, unit3Problems } from './unit-3';

export const dsaLessons: DsaLesson[] = [...unit1Lessons, ...unit2Lessons, ...unit3Lessons];
export const dsaProblems: DsaProblem[] = [...unit1Problems, ...unit2Problems, ...unit3Problems];

const lessonMap = new Map(dsaLessons.map((lesson) => [lesson.id, lesson]));
const problemMap = new Map(dsaProblems.map((problem) => [problem.id, problem]));

export const findLesson = (id: string) => lessonMap.get(id) ?? null;
export const findProblem = (id: string) => problemMap.get(id) ?? null;
export const allExercises = new Map<string, Exercise>(dsaLessons.flatMap((lesson) => lesson.exercises.map((exercise) => [exercise.id, exercise] as const)));

const L = (id: string): PathNodeDef => ({ id: `node-${id}`, kind: 'lesson', title: findLesson(id)?.title ?? id, lessonId: id });
const P = (id: string): PathNodeDef => ({ id: `node-${id}`, kind: 'problem', title: findProblem(id)?.title ?? id, problemIds: [id] });
const C = (unit: number, ...ids: string[]): PathNodeDef => ({ id: `node-checkpoint-${unit}`, kind: 'checkpoint', title: 'Checkpoint', problemIds: ids });
const X = (id: string): PathNodeDef => ({ id: `node-${id}`, kind: 'legendary', title: findProblem(id)?.title ?? id, problemIds: [id] });

export const dsaUnits: UnitDef[] = [
  {
    id: 'unit-1',
    number: 1,
    title: 'Complexity',
    ideas: 'Big-O, counting steps, best vs worst case',
    checkpointExample: 'Pick the faster of two solutions',
    nodes: [L('u1-l1'), P('sum-to-n'), L('u1-l2'), P('find-max'), L('u1-l3'), P('count-evens'), L('u1-l4'), P('second-largest'), C(1, 'even-sum-pairs'), X('max-subarray')],
  },
  {
    id: 'unit-2',
    number: 2,
    title: 'Arrays and strings',
    ideas: 'Traversal, prefix sums, in-place updates',
    checkpointExample: 'Running sum, reverse a string',
    nodes: [L('u2-l1'), P('max-consecutive-ones'), L('u2-l2'), P('range-sum'), L('u2-l3'), P('move-zeroes'), L('u2-l4'), C(2, 'running-sum', 'reverse-string'), X('trapping-rain')],
  },
  {
    id: 'unit-3',
    number: 3,
    title: 'Hashing',
    ideas: 'Hash maps and sets, frequency counts',
    checkpointExample: 'Two sum, valid anagram',
    nodes: [L('u3-l1'), P('contains-duplicate'), L('u3-l2'), P('first-unique'), L('u3-l3'), P('group-anagrams'), L('u3-l4'), C(3, 'two-sum', 'valid-anagram'), X('longest-consecutive')],
  },
  { id: 'unit-4', number: 4, title: 'Two pointers and sliding window', ideas: 'Opposite ends, growing and shrinking windows', checkpointExample: 'Longest substring without repeats', nodes: [] },
  { id: 'unit-5', number: 5, title: 'Stacks and queues', ideas: 'LIFO, FIFO, monotonic stack', checkpointExample: 'Valid parentheses, next greater element', nodes: [] },
  { id: 'unit-6', number: 6, title: 'Linked lists', ideas: 'Pointers, fast and slow, reversal', checkpointExample: 'Reverse a list, detect a cycle', nodes: [] },
  { id: 'unit-7', number: 7, title: 'Recursion', ideas: 'Base case, call stack, backtracking intro', checkpointExample: 'Subsets, permutations', nodes: [] },
  { id: 'unit-8', number: 8, title: 'Binary search', ideas: 'Sorted search, search on the answer', checkpointExample: 'First bad version, square root', nodes: [] },
  { id: 'unit-9', number: 9, title: 'Sorting', ideas: 'Merge sort, quicksort, custom comparators', checkpointExample: 'Merge intervals', nodes: [] },
  { id: 'unit-10', number: 10, title: 'Trees', ideas: 'Traversals, BST, depth and height', checkpointExample: 'Max depth, validate BST', nodes: [] },
  { id: 'unit-11', number: 11, title: 'Graphs', ideas: 'BFS, DFS, grids, topological order', checkpointExample: 'Number of islands, course schedule', nodes: [] },
  { id: 'unit-12', number: 12, title: 'Dynamic programming', ideas: 'Memoisation, tabulation, 1D and 2D DP', checkpointExample: 'Climbing stairs, coin change', nodes: [] },
];

const allNodes = dsaUnits.flatMap((unit) => unit.nodes);

export const nodeForLesson = (lessonId: string) => allNodes.find((node) => node.lessonId === lessonId) ?? null;
export const nodeForProblem = (problemId: string) => allNodes.find((node) => node.problemIds?.includes(problemId)) ?? null;
export const unitForNode = (nodeId: string) => dsaUnits.find((unit) => unit.nodes.some((node) => node.id === nodeId)) ?? null;

/** Everyone draws the daily problem from the same list. Legendary ones are left out. */
export const dailyPool = allNodes
  .filter((node) => node.kind === 'problem' || node.kind === 'checkpoint')
  .flatMap((node) => node.problemIds ?? []);

/** The problem's own animation, or a simple walk over its first array or string. */
export function exampleFrames(problem: DsaProblem, args: unknown[]): VisualFrame[] {
  if (problem.visualise) return (problem.visualise as (...input: unknown[]) => VisualFrame[])(...args);
  const first = args.find((arg) => Array.isArray(arg) || typeof arg === 'string');
  if (first === undefined) return [{ cells: args.map((arg) => JSON.stringify(arg)), active: [0], note: 'Input' }];
  const values = (typeof first === 'string' ? [...first] : (first as unknown[])).map((value) => (typeof value === 'string' ? value : JSON.stringify(value)));
  if (!values.length) return [{ cells: ['empty'], note: 'The input is empty' }];
  return scanFrames(values, (value, index) => `Step ${index + 1}: look at ${value}`);
}
