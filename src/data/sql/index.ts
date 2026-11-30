import type { PathNodeDef, UnitDef } from '@/types/dsa';
import type { SqlExercise, SqlLesson, SqlProblem } from '@/types/sql';

import { sqlUnit1Lessons, sqlUnit1Problems } from './unit-1';
import { sqlUnit2Lessons, sqlUnit2Problems } from './unit-2';
import { sqlUnit3Lessons, sqlUnit3Problems } from './unit-3';

export const sqlLessons: SqlLesson[] = [...sqlUnit1Lessons, ...sqlUnit2Lessons, ...sqlUnit3Lessons];
export const sqlProblems: SqlProblem[] = [...sqlUnit1Problems, ...sqlUnit2Problems, ...sqlUnit3Problems];

const lessonMap = new Map(sqlLessons.map((lesson) => [lesson.id, lesson]));
const problemMap = new Map(sqlProblems.map((problem) => [problem.id, problem]));

export const findSqlLesson = (id: string) => lessonMap.get(id) ?? null;
export const findSqlProblem = (id: string) => problemMap.get(id) ?? null;
export const allSqlExercises = new Map<string, SqlExercise>(sqlLessons.flatMap((lesson) => lesson.exercises.map((exercise) => [exercise.id, exercise] as const)));

const L = (id: string): PathNodeDef => ({ id: `sql-${id}`, kind: 'lesson', title: findSqlLesson(id)?.title ?? id, lessonId: id });
const P = (id: string): PathNodeDef => ({ id: `sql-${id}`, kind: 'problem', title: findSqlProblem(id)?.title ?? id, problemIds: [id] });
const C = (unit: number, ...ids: string[]): PathNodeDef => ({ id: `sql-checkpoint-${unit}`, kind: 'checkpoint', title: 'Checkpoint', problemIds: ids });
const X = (id: string): PathNodeDef => ({ id: `sql-${id}`, kind: 'legendary', title: findSqlProblem(id)?.title ?? id, problemIds: [id] });

export const sqlUnits: UnitDef[] = [
  {
    id: 'sql-unit-1',
    number: 1,
    title: 'Selecting data',
    ideas: 'SELECT, WHERE, ORDER BY, LIMIT, DISTINCT',
    checkpointExample: 'Filter and sort the students table',
    nodes: [L('s1-l1'), P('sq-cse-students'), L('s1-l2'), L('s1-l3'), P('sq-top-cgpa'), L('s1-l4'), P('sq-cities'), C(1, 'sq-final-years', 'sq-honours-search'), X('sq-second-highest')],
  },
  {
    id: 'sql-unit-2',
    number: 2,
    title: 'Aggregates and grouping',
    ideas: 'COUNT, SUM, AVG, GROUP BY, HAVING, CASE',
    checkpointExample: 'Monthly revenue, grade bands',
    nodes: [L('s2-l1'), P('sq-dept-count'), L('s2-l2'), P('sq-course-average'), L('s2-l3'), P('sq-big-spenders'), L('s2-l4'), C(2, 'sq-monthly-revenue', 'sq-grade-bands'), X('sq-busiest-day')],
  },
  {
    id: 'sql-unit-3',
    number: 3,
    title: 'Joins',
    ideas: 'INNER JOIN, LEFT JOIN, three tables, self joins',
    checkpointExample: 'Spend per customer, who is the boss',
    nodes: [L('s3-l1'), P('sq-order-names'), L('s3-l2'), P('sq-never-ordered'), L('s3-l3'), P('sq-toppers'), L('s3-l4'), C(3, 'sq-spend-per-customer', 'sq-manager-names'), X('sq-course-toppers')],
  },
  { id: 'sql-unit-4', number: 4, title: 'Subqueries and CTEs', ideas: 'IN, EXISTS, WITH, step by step queries', checkpointExample: 'Above average earners', nodes: [] },
  { id: 'sql-unit-5', number: 5, title: 'Window functions', ideas: 'ROW_NUMBER, RANK, running totals, LAG', checkpointExample: 'Rank students in each department', nodes: [] },
  { id: 'sql-unit-6', number: 6, title: 'Changing data', ideas: 'INSERT, UPDATE, DELETE, transactions', checkpointExample: 'Fix the marks without breaking anything', nodes: [] },
  { id: 'sql-unit-7', number: 7, title: 'Designing tables', ideas: 'Keys, constraints, normal forms', checkpointExample: 'Design a hostel booking schema', nodes: [] },
  { id: 'sql-unit-8', number: 8, title: 'Indexes and speed', ideas: 'Indexes, query plans, slow queries', checkpointExample: 'Make the results page fast', nodes: [] },
];

const allNodes = sqlUnits.flatMap((unit) => unit.nodes);

export const sqlNodeForLesson = (lessonId: string) => allNodes.find((node) => node.lessonId === lessonId) ?? null;
export const sqlNodeForProblem = (problemId: string) => allNodes.find((node) => node.problemIds?.includes(problemId)) ?? null;

/** Everyone draws the daily query from the same list. Legendary ones are left out. */
export const sqlDailyPool = allNodes.filter((node) => node.kind === 'problem' || node.kind === 'checkpoint').flatMap((node) => node.problemIds ?? []);

export const sqlStepCount = allNodes.length;
