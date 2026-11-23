import { findIdeLanguage, ideLanguages } from '@/data/code-snippets';
import type { CodeRunnerService } from '@/services/contracts';

import { runInSandbox } from './js-sandbox';
import { isPythonReady, preparePython, runPython } from './py-sandbox';

const normalise = (source: string) => source.replace(/\r\n/g, '\n').trim();
const JS_LIMIT_MS = 3000;
const PYTHON_LIMIT_MS = 8000;

/** Really runs JavaScript and Python. Other languages return labelled sample output. */
export const mockCodeRunner: CodeRunnerService = {
  mode: 'practice',

  languages: async () => ideLanguages.map(({ id, name, template }) => ({ id, name, template })),

  needsPreparing: (languageId) => languageId === 'python' && !isPythonReady(),

  prepare: async (languageId) => (languageId === 'python' ? preparePython() : true),

  async run({ languageId, source, stdin = '', timeLimitMs }) {
    if (languageId === 'javascript') return runInSandbox(source, stdin, timeLimitMs ?? JS_LIMIT_MS);
    if (languageId === 'python') return runPython(source, stdin, timeLimitMs ?? PYTHON_LIMIT_MS);
    const language = findIdeLanguage(languageId);
    if (normalise(source) === normalise(language.template)) {
      return { status: 'accepted', stdout: language.sample, stderr: '', simulated: true };
    }
    return {
      status: 'accepted',
      stdout: '',
      stderr: `${language.name} runs once the cloud runner is linked. In practice mode, JavaScript and Python really run.\n`,
      simulated: true,
    };
  },
};
