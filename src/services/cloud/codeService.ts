import { ideLanguages } from '@/data/code-snippets';
import type { CodeRunnerService, JudgeService } from '@/services/contracts';
import type { RunResult } from '@/types/code-runner';
import type { TestResult, Verdict } from '@/types/dsa';

import { api } from './client';

const failed = (message: string): RunResult => ({ status: 'internal_error', stdout: '', stderr: message });

/**
 * Runs code on AWS: every language, compiled and run in a sandbox with no internet, with real
 * timing. Nothing here is simulated.
 */
export const cloudCodeRunner: CodeRunnerService = {
  mode: 'cloud',

  languages: async () => ideLanguages.map(({ id, name, template }) => ({ id, name, template })),

  async run({ languageId, source, stdin = '', timeLimitMs }) {
    try {
      const res = await api('POST', '/code/run', { languageId, source, stdin, timeLimitMs }, 80_000);
      if (res.status !== 200) return failed((res.data.message as string) ?? 'The runner could not run this. Please try again.');
      return res.data as RunResult;
    } catch (error) {
      return failed(error instanceof Error ? error.message : 'The runner could not be reached. Please try again.');
    }
  },
};

async function judgeCall<T>(problemId: string, action: 'run' | 'submit' | 'complexity', body: object): Promise<T> {
  const res = await api('POST', `/judge/${problemId}/${action}`, body, 85_000);
  if (res.status !== 200) throw new Error((res.data.message as string) ?? 'The judge could not check this. Please try again.');
  return res.data as T;
}

/** The judge runs on the server, so hidden tests are checked there and their inputs never reach the phone. */
export const cloudJudgeService: JudgeService = {
  mode: 'cloud',
  run: (problemId, request) => judgeCall<TestResult[]>(problemId, 'run', request),
  submit: (problemId, request) => judgeCall<Verdict>(problemId, 'submit', request),
  complexity: (problemId, request) => judgeCall(problemId, 'complexity', request),
};
