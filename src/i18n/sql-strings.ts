/** SQL Quest text. Shared quest words (energy, gems, check, continue) come from dsa-strings. */
const en = {
  questTitle: 'SQL Quest',
  questTagline: 'Write real queries on real tables, one short level at a time',
  dailyQuery: 'Daily query',
  tables: 'Tables',
  exampleData: 'Example data',
  expectedResult: 'Expected result',
  yourResult: 'Your result',
  tabQuery: 'Query',
  tabData: 'Data',
  anyOrder: 'Any row order is accepted.',
  inOrder: 'Rows must be in the order the question asks for.',
  preparingSql: 'Loading SQLite (about {mb} MB, only the first time)…',
  sqlFailed: 'SQLite could not load. Connect to the internet once and try again.',
  runToSee: 'Run your query to see its result next to the expected one.',
  matches: 'Matches the expected result',
  sqlError: 'SQL error',
  datasetsPassed: '{passed} of {total} datasets matched',
  hiddenData: 'It went wrong on hidden data. Think about ties, missing values (NULL) and empty tables.',
  publicData: 'It went wrong on the example data. Run it to compare the rows.',
  referenceQuery: 'Reference query',
  yourQuery: 'Your query',
  formatHint: 'Column names do not matter, only the values.',
};

export type SqlStringKey = keyof typeof en;

export function useSqlT() {
  return (key: SqlStringKey, values?: Record<string, string | number>) => {
    let text: string = en[key];
    if (values) for (const [name, value] of Object.entries(values)) text = text.replace(`{${name}}`, String(value));
    return text;
  };
}
