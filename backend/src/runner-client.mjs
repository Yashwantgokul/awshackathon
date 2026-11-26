import { InvokeCommand, LambdaClient } from '@aws-sdk/client-lambda';

const lambda = new LambdaClient({});
const MAX_SOURCE = 200 * 1024;

/** Runs one program on the sandboxed runner. Never throws: failures come back as internal_error. */
export async function runCode({ languageId, source, stdin = '', timeLimitMs }) {
  if (!process.env.RUNNER_FUNCTION) return { status: 'internal_error', stdout: '', stderr: 'The code runner is not set up yet.' };
  if (typeof source !== 'string' || source.length > MAX_SOURCE) {
    return { status: 'internal_error', stdout: '', stderr: 'The program is missing or too large.' };
  }
  try {
    const res = await lambda.send(
      new InvokeCommand({
        FunctionName: process.env.RUNNER_FUNCTION,
        Payload: Buffer.from(JSON.stringify({ languageId, source, stdin: String(stdin).slice(0, 1_000_000), timeLimitMs })),
      }),
    );
    const text = Buffer.from(res.Payload ?? []).toString('utf8');
    if (res.FunctionError) return { status: 'internal_error', stdout: '', stderr: 'The runner stopped. Please try again.' };
    return JSON.parse(text);
  } catch (error) {
    console.error('runner invoke failed', error);
    return { status: 'internal_error', stdout: '', stderr: 'The runner could not be reached. Please try again.' };
  }
}

/** Same shape as the app's practice-mode runner, so the judge code works unchanged. */
export const mockCodeRunner = { mode: 'cloud', run: runCode };
