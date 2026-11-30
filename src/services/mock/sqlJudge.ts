import { lessonDatabases } from '@/data/sql/databases';
import { findSqlProblem } from '@/data/sql';
import type { ExerciseResult, ResultTable } from '@/types/dsa';
import type { QueryOutcome, SqlCheck, SqlData, SqlProblem, SqlRunResult, SqlTableDef, SqlVerdict } from '@/types/sql';
import { compareTables, setupScript } from '@/utils/sql-judge';

import { isSqlReady, prepareSql, runSql } from './sql-sandbox';

/** Expected results depend only on the reference query and data, so each is worked out once. */
const expectedCache = new Map<string, ResultTable>();

async function expectedFor(key: string, tables: SqlTableDef[], datasets: SqlData[], reference: string): Promise<ResultTable[]> {
  const missing = datasets.map((_, i) => i).filter((i) => !expectedCache.has(`${key}#${i}`));
  if (missing.length) {
    const outcomes = await runSql(missing.map((i) => ({ setup: setupScript(tables, datasets[i]), sql: reference })));
    outcomes.forEach((outcome, n) => {
      if (!outcome.ok) throw new Error(outcome.kind === 'unavailable' ? outcome.error : `The answer key failed to run: ${outcome.error}`);
      expectedCache.set(`${key}#${missing[n]}`, outcome.table);
    });
  }
  return datasets.map((_, i) => expectedCache.get(`${key}#${i}`) as ResultTable);
}

const datasetsOf = (problem: SqlProblem) => [problem.example, ...problem.hidden];

const emptyQuery = (sql: string) => !sql.replace(/--[^\n]*/g, '').trim();

function judgeOne(outcome: QueryOutcome, expected: ResultTable, ordered: boolean): SqlRunResult {
  if (!outcome.ok) return { outcome, expected, status: 'error' };
  const comparison = compareTables(outcome.table, expected, ordered);
  return comparison.same ? { outcome, expected, status: 'passed' } : { outcome, expected, status: 'wrong_answer', reason: comparison.reason };
}

export const sqlJudge = {
  /** SQLite downloads once, so screens can show a loading note the first time. */
  needsPreparing: () => !isSqlReady(),
  prepare: prepareSql,

  /** Runs the query on the example data only, and shows both results. */
  async run(problemId: string, sql: string): Promise<SqlRunResult> {
    const problem = findSqlProblem(problemId);
    if (!problem) throw new Error('This problem does not exist.');
    const [expected] = await expectedFor(problem.id, problem.tables, [problem.example], problem.reference);
    if (emptyQuery(sql)) return { outcome: { ok: false, kind: 'sql_error', error: 'Write a query first.' }, expected, status: 'error' };
    const [outcome] = await runSql([{ setup: setupScript(problem.tables, problem.example), sql }]);
    return judgeOne(outcome, expected, problem.ordered);
  },

  /** Runs the query on the example and every hidden dataset. */
  async submit(problemId: string, sql: string): Promise<SqlVerdict> {
    const problem = findSqlProblem(problemId);
    if (!problem) throw new Error('This problem does not exist.');
    const datasets = datasetsOf(problem);
    const total = datasets.length;
    const expected = await expectedFor(problem.id, problem.tables, datasets, problem.reference);
    if (emptyQuery(sql)) return { status: 'compile_error', passed: 0, total, message: 'Write a query first.' };
    const outcomes = await runSql(datasets.map((data) => ({ setup: setupScript(problem.tables, data), sql })));

    let passed = 0;
    let slowest = 0;
    let failure: SqlVerdict | null = null;
    outcomes.forEach((outcome, index) => {
      const result = judgeOne(outcome, expected[index], problem.ordered);
      if (outcome.ok) slowest = Math.max(slowest, outcome.ms);
      if (result.status === 'passed') {
        passed += 1;
        return;
      }
      if (failure) return;
      const scope = index === 0 ? 'public' : 'hidden';
      if (!outcome.ok) {
        const status = outcome.kind === 'time_limit' ? 'time_limit' : outcome.kind === 'unavailable' ? 'internal_error' : 'runtime_error';
        failure = { status, passed: 0, total, firstFailure: { scope }, message: outcome.error };
      } else {
        // Hidden data is never shown, but the kind of mistake is.
        failure = { status: 'wrong_answer', passed: 0, total, firstFailure: { scope }, reason: result.reason };
      }
    });
    if (failure) {
      const found = failure as SqlVerdict;
      // A broken query fails on every dataset, so it is not scored as a wrong answer.
      if (found.status === 'runtime_error' && passed === 0) return { ...found, status: 'compile_error' };
      return { ...found, passed, runtimeMs: slowest };
    }
    return { status: 'accepted', passed, total, runtimeMs: slowest };
  },
};

/** Checks a lesson's typed query against the lesson database. */
export async function runSqlCheck(sql: string, check: SqlCheck): Promise<Omit<ExerciseResult, 'explanation'>> {
  const db = lessonDatabases[check.db];
  if (!db) return { correct: false, invalid: true, detail: 'This exercise has no database.' };
  if (emptyQuery(sql)) return { correct: false, invalid: true, detail: 'Write the query first.' };
  const setup = setupScript(db.tables, db.data);
  let expected: ResultTable;
  try {
    [expected] = await expectedFor(`lesson:${check.db}:${check.expected}`, db.tables, [db.data], check.expected);
  } catch (error) {
    return { correct: false, invalid: true, detail: error instanceof Error ? error.message : 'SQLite could not load.' };
  }
  const [outcome] = await runSql([{ setup, sql }]);
  if (!outcome.ok) {
    // A typo is not a wrong answer, so it does not cost energy.
    return { correct: false, invalid: true, detail: outcome.kind === 'sql_error' ? `SQLite says: ${outcome.error}` : outcome.error };
  }
  const comparison = compareTables(outcome.table, expected, !!check.ordered);
  return comparison.same ? { correct: true } : { correct: false, detail: comparison.reason };
}
