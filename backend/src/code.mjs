/**
 * Code runner and DSA judge API:
 *
 *   POST /code/run                       run a program, return its output
 *   POST /judge/{problem}/run            public and custom tests
 *   POST /judge/{problem}/submit         public and hidden tests (hidden inputs never leave the server)
 *   POST /judge/{problem}/complexity     runtime by input size
 *
 * Student code only ever runs on the runner Lambda (no internet, logs-only role). The hidden
 * tests live in this function and are sent to the runner as part of a program, never as files.
 */
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';

import { judge } from './judge-bundle.mjs';
import { runCode } from './runner-client.mjs';

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const { TABLE_NAME } = process.env;
const RUNS_PER_HOUR = 300;

const json = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

/** Counts a student's runs for the hour, so a script can't use the runner as a free computer. */
async function underQuota(userId) {
  const hour = new Date().toISOString().slice(0, 13);
  try {
    await db.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { pk: `USER#${userId}`, sk: `CODE#${hour}` },
        UpdateExpression: 'ADD #c :one SET #t = :ttl',
        ConditionExpression: 'attribute_not_exists(#c) OR #c < :max',
        ExpressionAttributeNames: { '#c': 'count', '#t': 'ttl' },
        ExpressionAttributeValues: { ':one': 1, ':max': RUNS_PER_HOUR, ':ttl': Math.floor(Date.now() / 1000) + 7200 },
      }),
    );
    return true;
  } catch (error) {
    if (error.name === 'ConditionalCheckFailedException') return false;
    throw error;
  }
}

export const handler = async (event) => {
  const userId = event.requestContext?.authorizer?.jwt?.claims?.sub;
  if (!userId) return json(401, { message: 'Unauthorized' });
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const path = event.rawPath;
    if (!(await underQuota(userId))) {
      return json(429, { message: 'You have used a lot of runs this hour. Take a short break and try again.' });
    }
    if (path === '/code/run') {
      return json(200, await runCode({ languageId: body.languageId, source: body.source, stdin: body.stdin, timeLimitMs: body.timeLimitMs }));
    }
    const problemId = event.pathParameters?.id;
    const request = { languageId: body.languageId, source: body.source, customInputs: Array.isArray(body.customInputs) ? body.customInputs.slice(0, 8) : [] };
    if (typeof request.source !== 'string') return json(400, { message: 'Send your code.' });
    if (path.endsWith('/run')) return json(200, await judge.run(problemId, request));
    if (path.endsWith('/submit')) return json(200, await judge.submit(problemId, request));
    if (path.endsWith('/complexity')) return json(200, await judge.complexity(problemId, request));
    return json(404, { message: 'Not found' });
  } catch (error) {
    console.error(error);
    return json(error instanceof Error && /does not exist/.test(error.message) ? 404 : 500, { message: error instanceof Error && /does not exist/.test(error.message) ? error.message : 'Something went wrong.' });
  }
};
