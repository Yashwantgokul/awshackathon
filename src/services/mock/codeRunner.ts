import { findIdeLanguage, ideLanguages } from '@/data/code-snippets';
import type { CodeRunnerService } from '@/services/contracts';

import { runInSandbox } from './js-sandbox';
import { isPythonReady, preparePython, runPython } from './py-sandbox';

const JS_LIMIT_MS = 3000;
const PYTHON_LIMIT_MS = 8000;

/** Really runs JavaScript and Python on the device. Other languages need the cloud runner. */
export const mockCodeRunner: CodeRunnerService = {
  mode: 'practice',

  languages: async () => ideLanguages.map(({ id, name, template }) => ({ id, name, template })),

  needsPreparing: (languageId) => languageId === 'python' && !isPythonReady(),

  prepare: async (languageId) => (languageId === 'python' ? preparePython() : true),

  async run({ languageId, source, stdin = '', timeLimitMs }) {
    if (languageId === 'javascript') return runInSandbox(source, stdin, timeLimitMs ?? JS_LIMIT_MS);
    if (languageId === 'python') return runPython(source, stdin, timeLimitMs ?? PYTHON_LIMIT_MS);
    // Nothing is simulated: other languages need the cloud runner, which needs a sign-in.
    const language = findIdeLanguage(languageId);
    return {
      status: 'internal_error',
      stdout: '',
      stderr: `Sign in with Google to run ${language.name}. JavaScript and Python run on this device without an account.\n`,
    };
  },
};
