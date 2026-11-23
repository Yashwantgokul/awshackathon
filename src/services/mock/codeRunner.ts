import { findIdeLanguage, ideLanguages } from '@/data/code-snippets';
import type { CodeRunnerService } from '@/services/contracts';

import { runInSandbox } from './js-sandbox';

const normalise = (source: string) => source.replace(/\r\n/g, '\n').trim();

/** Really runs JavaScript. Other languages return clearly labelled sample output. */
export const mockCodeRunner: CodeRunnerService = {
  mode: 'practice',

  languages: async () => ideLanguages.map(({ id, name, template }) => ({ id, name, template })),

  async run({ languageId, source, stdin = '' }) {
    if (languageId === 'javascript') return runInSandbox(source, stdin);
    const language = findIdeLanguage(languageId);
    if (normalise(source) === normalise(language.template)) {
      return { status: 'accepted', stdout: language.sample, stderr: '', simulated: true };
    }
    return {
      status: 'accepted',
      stdout: '',
      stderr: `${language.name} runs once the cloud runner is linked. In practice mode, only JavaScript really runs.\n`,
      simulated: true,
    };
  },
};
