import type { ResultTable } from '@/types/dsa';
import type { SqlData, SqlTableDef, SqlValue } from '@/types/sql';

const literal = (value: SqlValue) => (value === null ? 'NULL' : typeof value === 'number' ? String(value) : `'${value.replace(/'/g, "''")}'`);

/** The SQL that builds a fresh copy of the tables and fills them. */
export function setupScript(tables: SqlTableDef[], data: SqlData) {
  return tables
    .map((table) => {
      const create = `CREATE TABLE ${table.name} (${table.columns.map((c) => `${c.name} ${c.type}`).join(', ')});`;
      const rows = data[table.name] ?? [];
      const insert = rows.length ? `INSERT INTO ${table.name} VALUES ${rows.map((row) => `(${row.map(literal).join(', ')})`).join(', ')};` : '';
      return `${create}\n${insert}`;
    })
    .join('\n');
}

/** One table's rows as a grid, for the schema and data views. */
export const tableData = (table: SqlTableDef, data: SqlData): ResultTable => ({
  columns: table.columns.map((c) => c.name),
  rows: data[table.name] ?? [],
});

/** Averages print with long tails, so numbers match to two decimal places. */
function cellKey(value: SqlValue) {
  if (value === null) return 'n:';
  if (typeof value === 'number') return `d:${Math.round(value * 100) / 100}`;
  return `s:${value}`;
}

const rowKey = (row: SqlValue[]) => row.map(cellKey).join('\u0001');

export type Comparison = { same: true } | { same: false; reason: string; badRows: number[] };

/** Column names may differ. Values, row count and, when asked, order must match. */
export function compareTables(actual: ResultTable, expected: ResultTable, ordered: boolean): Comparison {
  if (!actual.columns.length) {
    return { same: false, reason: 'Your SQL did not return a result. End with a SELECT that shows the answer.', badRows: [] };
  }
  if (actual.columns.length !== expected.columns.length) {
    return {
      same: false,
      reason: `Expected ${expected.columns.length} ${expected.columns.length === 1 ? 'column' : 'columns'} but got ${actual.columns.length}. Select only the columns the question asks for.`,
      badRows: [],
    };
  }
  const got = actual.rows.map(rowKey);
  const want = expected.rows.map(rowKey);
  if (got.length !== want.length) {
    return { same: false, reason: `Expected ${want.length} ${want.length === 1 ? 'row' : 'rows'} but got ${got.length}.`, badRows: [] };
  }
  const sortedGot = [...got].sort();
  const sortedWant = [...want].sort();
  const sameSet = sortedGot.every((key, i) => key === sortedWant[i]);
  if (!sameSet) {
    const left = new Map<string, number>();
    want.forEach((key) => left.set(key, (left.get(key) ?? 0) + 1));
    const badRows: number[] = [];
    got.forEach((key, i) => {
      const count = left.get(key) ?? 0;
      if (count > 0) left.set(key, count - 1);
      else badRows.push(i);
    });
    return { same: false, reason: 'Some rows have different values from the expected result.', badRows };
  }
  if (ordered && got.some((key, i) => key !== want[i])) {
    const badRows = got.flatMap((key, i) => (key !== want[i] ? [i] : []));
    return { same: false, reason: 'The right rows, in the wrong order. Check your ORDER BY.', badRows };
  }
  return { same: true };
}
