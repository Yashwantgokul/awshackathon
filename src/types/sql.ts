import type { Difficulty, DsaLesson, DsaSubmission, Exercise, NodeProgress, ResultTable, VerdictStatus } from './dsa';

export type SqlValue = string | number | null;

export interface SqlColumn {
  name: string;
  type: 'INTEGER' | 'REAL' | 'TEXT';
}

export interface SqlTableDef {
  name: string;
  columns: SqlColumn[];
}

/** Rows for every table, keyed by table name. Tables left out stay empty. */
export type SqlData = Record<string, SqlValue[][]>;

/** A set of tables and the rows in them. Every check starts from a fresh copy. */
export interface SqlDatabase {
  id: string;
  tables: SqlTableDef[];
  data: SqlData;
}

/** How a lesson's typed query is checked: it must give the same rows as `expected`. */
export interface SqlCheck {
  /** A lesson database id from data/sql/databases. */
  db: string;
  expected: string;
  /** Row order matters only when the question asks for an order. */
  ordered?: boolean;
}

export type SqlExercise = Exercise<SqlCheck>;
export type SqlLesson = DsaLesson<SqlCheck>;

export interface SqlProblem {
  id: string;
  title: string;
  difficulty: Difficulty;
  unit: number;
  tags: string[];
  statement: string;
  tables: SqlTableDef[];
  /** The data shown to the student, and the first test. */
  example: SqlData;
  /** More data the answer must also be right for. Never shown. */
  hidden: SqlData[];
  /** True when the question asks for rows in a set order. */
  ordered: boolean;
  starter: string;
  reference: string;
  hints: [string, string, string];
  editorial: { approach: string; why: string };
}

/** What a query gave back, or why it failed. */
export type QueryOutcome =
  | { ok: true; table: ResultTable; ms: number }
  | { ok: false; error: string; kind: 'sql_error' | 'time_limit' | 'unavailable' };

export interface SqlRunResult {
  outcome: QueryOutcome;
  expected: ResultTable;
  status: 'passed' | 'wrong_answer' | 'error';
  /** Why the rows differ, in plain words. */
  reason?: string;
}

export interface SqlVerdict {
  status: VerdictStatus;
  passed: number;
  total: number;
  firstFailure?: { scope: 'public' | 'hidden' };
  runtimeMs?: number;
  message?: string;
  reason?: string;
}

export interface SqlSolved {
  solvedAt: number;
  firstTry: boolean;
  usedHints: boolean;
}

/** SQL Quest progress. Gems, energy and the streak live in the shared DSA wallet. */
export interface SqlProgress {
  nodes: Record<string, NodeProgress>;
  solved: Record<string, SqlSolved>;
  attempts: Record<string, number>;
  hints: Record<string, number>;
  editorialPeeks: string[];
  submissions: Omit<DsaSubmission, 'language'>[];
  drafts: Record<string, string>;
  xpEarned: number;
  dailyDone: string[];
  badges: string[];
}
