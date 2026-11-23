import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = process.env.TABLE_NAME;
const MAX_BYTES = 350_000; // DynamoDB items cap at 400 KB

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

export const handler = async (event) => {
  const userId = event.requestContext?.authorizer?.jwt?.claims?.sub;
  if (!userId) return json(401, { message: 'Unauthorized' });
  const key = { pk: `USER#${userId}`, sk: 'STATE' };

  if (event.requestContext.http.method === 'GET') {
    const { Item } = await db.send(new GetCommand({ TableName: TABLE, Key: key }));
    return json(200, { state: Item?.state ?? null, updatedAt: Item?.updatedAt ?? null });
  }

  const raw = event.body ?? '';
  if (Buffer.byteLength(raw) > MAX_BYTES) return json(413, { message: 'State too large' });
  let state;
  try {
    state = JSON.parse(raw);
  } catch {
    return json(400, { message: 'Body must be JSON' });
  }
  if (typeof state !== 'object' || state === null || Array.isArray(state)) {
    return json(400, { message: 'Body must be a JSON object' });
  }
  const updatedAt = Date.now();
  await db.send(new PutCommand({ TableName: TABLE, Item: { ...key, state, updatedAt } }));
  return json(200, { updatedAt });
};
