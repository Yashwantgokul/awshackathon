import { findProblem } from '@/data/dsa';
import type { CodeRunnerService, JudgeService } from '@/services/contracts';
import type { CodeCheck, DsaLanguage, DsaProblem, JudgeRequest, TestResult, TestStatus, Verdict } from '@/types/dsa';
import { buildProgram, digest, parseCustomInput, parseHarness, type HarnessLine, type HarnessSpec } from '@/utils/dsa-harness';

import { mockCodeRunner } from './codeRunner';

/** The device is slower and noisier than a judge, so limits are generous. */
const RUN_BUDGET_MS: Record<DsaLanguage, number> = { javascript: 5000, python: 10000 };
const LANGUAGE_FACTOR: Record<DsaLanguage, number> = { javascript: 1, python: 4 };

const runner: CodeRunnerService = mockCodeRunner;
const asLanguage = (id: string): DsaLanguage => (id === 'python' ? 'python' : 'javascript');
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const showArgs = (args: unknown[]) => args.map((arg) => JSON.stringify(arg)).join(', ');
const shorten = (text: string, max = 400) => (text.length > max ? `${text.slice(0, max)}…` : text);

type Execution =
  | { kind: 'compile'; message: string }
  | { kind: 'failed'; message: string }
  | { kind: 'ran'; lines: Map<number, HarnessLine>; timedOut: boolean; message: string };

async function execute(language: DsaLanguage, source: string, spec: HarnessSpec, inputs: unknown[][], visible: number): Promise<Execution> {
  const program = buildProgram(language, source, spec, inputs, visible);
  const result = await runner.run({ languageId: language, source: program.source, stdin: program.stdin, timeLimitMs: RUN_BUDGET_MS[language] });
  if (result.status === 'compile_error') return { kind: 'compile', message: result.compileOutput || result.stderr };
  if (result.status === 'internal_error') return { kind: 'failed', message: result.stderr || 'The runner stopped.' };
  const { lines } = parseHarness(result.stdout);
  return {
    kind: 'ran',
    lines,
    timedOut: result.status === 'time_limit',
    // A crash outside the function, such as bad top-level code, stops every test.
    message: result.status === 'runtime_error' ? result.stderr : '',
  };
}

function classify(line: HarnessLine | undefined, expected: ReturnType<typeof digest>, limitMs: number, timedOut: boolean): TestStatus {
  if (!line) return timedOut ? 'time_limit' : 'not_run';
  if (!line.ok) return 'runtime_error';
  if ((line.ms ?? 0) > limitMs) return 'time_limit';
  return line.len === expected.len && line.h === expected.h ? 'passed' : 'wrong_answer';
}

const specFor = (problem: DsaProblem, language: DsaLanguage): HarnessSpec => ({
  fn: problem.fn[language],
  outArg: problem.outArg,
  compare: problem.compare,
});

function hiddenCases(problem: DsaProblem) {
  const large = (problem.largeInputs?.() ?? []).map((args) => ({
    args,
    expected: (problem.solve as (...input: unknown[]) => unknown)(...clone(args)),
  }));
  return [...problem.hiddenTests, ...large];
}

export const mockJudgeService: JudgeService = {
  mode: 'practice',

  async run(problemId, request: JudgeRequest) {
    const problem = findProblem(problemId);
    if (!problem) throw new Error('This problem does not exist.');
    const language = asLanguage(request.languageId);
    const custom = (request.customInputs ?? []).map((text) => ({ text, parsed: parseCustomInput(text, problem.params) }));
    const valid = custom.filter((c): c is { text: string; parsed: { args: unknown[] } } => 'args' in c.parsed);
    const inputs = [...problem.publicTests.map((t) => t.args), ...valid.map((c) => c.parsed.args)];
    const execution = await execute(language, request.source, specFor(problem, language), clone(inputs), inputs.length);
    const limit = problem.timeLimitMs * LANGUAGE_FACTOR[language];
    const publicCount = problem.publicTests.length;

    if (execution.kind !== 'ran') {
      const status: TestStatus = execution.kind === 'compile' ? 'compile_error' : 'not_run';
      return problem.publicTests.map((test, index) => ({
        id: `public-${index}`,
        scope: 'public' as const,
        status,
        input: showArgs(test.args),
        expected: digest(test.expected, problem.compare).text,
        error: index === 0 ? execution.message : undefined,
      }));
    }

    const results: TestResult[] = problem.publicTests.map((test, index) => {
      const line = execution.lines.get(index);
      const expected = digest(test.expected, problem.compare);
      const status = classify(line, expected, limit, execution.timedOut);
      return {
        id: `public-${index}`,
        scope: 'public',
        status: status === 'not_run' && execution.message ? 'runtime_error' : status,
        input: shorten(showArgs(test.args)),
        expected: shorten(expected.text),
        actual: line?.out,
        logs: line?.log,
        error: line?.err ?? (status === 'not_run' ? execution.message : undefined),
        runtimeMs: line?.ms,
      };
    });

    let validIndex = 0;
    for (const [index, entry] of custom.entries()) {
      if ('error' in entry.parsed) {
        results.push({ id: `custom-${index}`, scope: 'custom', status: 'runtime_error', input: entry.text, error: entry.parsed.error });
        continue;
      }
      const line = execution.lines.get(publicCount + validIndex);
      validIndex += 1;
      const status: TestStatus = !line ? (execution.timedOut ? 'time_limit' : 'not_run') : line.ok ? ((line.ms ?? 0) > limit ? 'time_limit' : 'ran') : 'runtime_error';
      results.push({ id: `custom-${index}`, scope: 'custom', status, input: shorten(entry.text), actual: line?.out, logs: line?.log, error: line?.err, runtimeMs: line?.ms });
    }
    return results;
  },

  async submit(problemId, request: JudgeRequest): Promise<Verdict> {
    const problem = findProblem(problemId);
    if (!problem) throw new Error('This problem does not exist.');
    const language = asLanguage(request.languageId);
    const hidden = hiddenCases(problem);
    const all = [...problem.publicTests, ...hidden];
    const total = all.length;
    const execution = await execute(language, request.source, specFor(problem, language), clone(all.map((t) => t.args)), 0);
    if (execution.kind === 'compile') return { status: 'compile_error', passed: 0, total, message: execution.message };
    if (execution.kind === 'failed') return { status: 'internal_error', passed: 0, total, message: execution.message };

    const limit = problem.timeLimitMs * LANGUAGE_FACTOR[language];
    let passed = 0;
    let slowest = 0;
    let firstFailure: Verdict['firstFailure'];
    let message: string | undefined;
    all.forEach((test, index) => {
      const line = execution.lines.get(index);
      const raw = classify(line, digest(test.expected, problem.compare), limit, execution.timedOut);
      const status = raw === 'not_run' ? (execution.message ? 'runtime_error' : 'time_limit') : raw;
      if (line?.ms) slowest = Math.max(slowest, line.ms);
      if (status === 'passed') {
        passed += 1;
        return;
      }
      if (firstFailure) return;
      firstFailure = {
        category: status === 'time_limit' ? 'time_limit' : status === 'runtime_error' ? 'runtime_error' : 'wrong_answer',
        scope: index < problem.publicTests.length ? 'public' : 'hidden',
      };
      // Errors from hidden tests could echo their inputs, so only public ones are shown.
      if (status === 'runtime_error' && index < problem.publicTests.length) message = line?.err ?? execution.message;
    });
    if (firstFailure) return { status: firstFailure.category, passed, total, firstFailure, runtimeMs: slowest, message };
    return { status: 'accepted', passed, total, runtimeMs: slowest };
  },

  // Device timing is too noisy for a fair graph, so this waits for Judge0.
  complexity: async () => [],
};

/** Runs a lesson's short JavaScript exercise against its tests. */
export async function runCodeCheck(source: string, check: CodeCheck) {
  const spec: HarnessSpec = { fn: check.fn, outArg: check.outArg };
  const inputs = clone(check.tests.map((test) => test.args));
  const execution = await execute('javascript', source, spec, inputs, inputs.length);
  if (execution.kind === 'compile') return { correct: false, invalid: true, detail: execution.message };
  if (execution.kind === 'failed') return { correct: false, invalid: true, detail: execution.message };
  for (const [index, test] of check.tests.entries()) {
    const line = execution.lines.get(index);
    const status = classify(line, digest(test.expected), RUN_BUDGET_MS.javascript, execution.timedOut);
    if (status === 'passed') continue;
    if (status === 'time_limit') return { correct: false, detail: 'This never finished. Check that the loop ends.' };
    if (status === 'runtime_error') return { correct: false, detail: line?.err ?? execution.message };
    return { correct: false, detail: `For ${showArgs(test.args)}, expected ${digest(test.expected).text} but got ${line?.out ?? 'nothing'}.` };
  }
  return { correct: true };
}
