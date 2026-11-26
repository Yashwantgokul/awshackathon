/**
 * System Design Lab API. Real runs happen on the test bench machine (EC2), which is only
 * on while someone is using it:
 *
 *   POST   /design/runs        submit a design; wakes the bench if it is stopped
 *   GET    /design/runs/{id}   progress and result
 *   DELETE /design/runs/{id}   cancel
 *
 * A run belongs to the signed-in student who submitted it. While the bench is waking up, the
 * run waits in "provisioning" and is forwarded to the bench as soon as it answers.
 */
import { DescribeInstancesCommand, EC2Client, StartInstancesCommand } from '@aws-sdk/client-ec2';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';
import { randomBytes } from 'node:crypto';

const ec2 = new EC2Client({});
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const secrets = new SecretsManagerClient({});
const { TABLE_NAME, DESIGN_INSTANCE_ID, DESIGN_SECRET_ARN } = process.env;
const PORT = 8787;

const json = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const keyFor = (id) => ({ pk: `DESIGN#${id}`, sk: 'RUN' });

let cachedToken = null;
async function accessToken() {
  cachedToken ??= (await secrets.send(new GetSecretValueCommand({ SecretId: DESIGN_SECRET_ARN }))).SecretString.trim();
  return cachedToken;
}

/** Calls the bench machine. Returns null when it cannot be reached. */
async function bench(ip, method, path, body, authorization, timeoutMs = 4000) {
  const res = await fetch(`http://${ip}:${PORT}${path}`, {
    method,
    headers: {
      'x-design-access': await accessToken(),
      'content-type': 'application/json',
      ...(authorization ? { authorization: `Bearer ${authorization}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  }).catch(() => null);
  if (!res) return null;
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

/** The bench's address once it is up and answering; starts it if it is stopped. */
async function readyBench() {
  const { Reservations } = await ec2.send(new DescribeInstancesCommand({ InstanceIds: [DESIGN_INSTANCE_ID] }));
  const instance = Reservations?.[0]?.Instances?.[0];
  if (!instance) return null;
  const state = instance.State?.Name;
  if (state === 'stopped') {
    await ec2.send(new StartInstancesCommand({ InstanceIds: [DESIGN_INSTANCE_ID] })).catch(() => {});
    return null;
  }
  if (state !== 'running' || !instance.PublicIpAddress) return null;
  const health = await bench(instance.PublicIpAddress, 'GET', '/health', undefined, undefined, 2500);
  return health?.status === 200 ? instance.PublicIpAddress : null;
}

async function save(record, patch) {
  Object.assign(record, patch);
  await db.send(new PutCommand({ TableName: TABLE_NAME, Item: record }));
}

const waiting = (id) => ({ id, status: 'running', stage: 'provisioning', queuePosition: 0 });

async function submit(userId, body) {
  if (typeof body.scenarioId !== 'string' || typeof body.decisions !== 'object' || body.decisions === null) {
    return json(400, { message: 'That design is not valid.' });
  }
  const id = randomBytes(12).toString('hex');
  const record = {
    ...keyFor(id),
    owner: userId,
    scenarioId: body.scenarioId,
    decisions: body.decisions,
    ttl: Math.floor(Date.now() / 1000) + 3 * 3600,
  };
  await db.send(new PutCommand({ TableName: TABLE_NAME, Item: record }));
  // Wake the machine now, so it is warming while the student waits.
  await readyBench().catch(() => null);
  return json(200, { id, token: '' });
}

async function state(userId, id) {
  const record = await get(id, userId);
  if (!record) return json(404, { message: 'This run is no longer available.' });

  if (!record.upstreamId) {
    const ip = await readyBench();
    if (!ip) return json(200, waiting(id));
    const sent = await bench(ip, 'POST', '/v1/design/runs', { scenarioId: record.scenarioId, decisions: record.decisions, studentKey: userId }, undefined, 15000);
    if (!sent) return json(200, waiting(id));
    if (sent.status !== 202) {
      // The bench refused the design: busy, over quota, or not ready yet.
      const retry = sent.data.error === 'images_missing' || sent.data.error === 'docker_down';
      if (retry) return json(200, waiting(id));
      await save(record, { failure: sent.data.message ?? 'The test bench could not run this design.' });
      return json(200, { id, status: 'failed', stage: 'queued', queuePosition: 0, error: record.failure });
    }
    await save(record, { upstreamId: sent.data.id, upstreamToken: sent.data.token });
  }
  if (record.failure) return json(200, { id, status: 'failed', stage: 'queued', queuePosition: 0, error: record.failure });

  const ip = await readyBench();
  const upstream = ip ? await bench(ip, 'GET', `/v1/design/runs/${record.upstreamId}`, undefined, record.upstreamToken, 6000) : null;
  if (!upstream) return json(200, { id, status: 'running', stage: 'deploying', queuePosition: 0 });
  if (upstream.status === 404) return json(200, { id, status: 'failed', stage: 'queued', queuePosition: 0, error: 'This run is no longer available.' });
  return json(200, { ...upstream.data, id });
}

async function cancel(userId, id) {
  const record = await get(id, userId);
  if (!record) return json(200, { ok: true });
  if (record.upstreamId) {
    const ip = await readyBench();
    if (ip) await bench(ip, 'DELETE', `/v1/design/runs/${record.upstreamId}`, undefined, record.upstreamToken, 6000);
  }
  await db.send(new DeleteCommand({ TableName: TABLE_NAME, Key: keyFor(id) }));
  return json(200, { ok: true });
}

async function get(id, userId) {
  if (!/^[a-f0-9]{24}$/.test(id ?? '')) return null;
  const { Item } = await db.send(new GetCommand({ TableName: TABLE_NAME, Key: keyFor(id) }));
  return Item && Item.owner === userId ? Item : null;
}

export const handler = async (event) => {
  const userId = event.requestContext?.authorizer?.jwt?.claims?.sub;
  if (!userId) return json(401, { message: 'Unauthorized' });
  const method = event.requestContext.http.method;
  const id = event.pathParameters?.id;
  try {
    if (method === 'POST' && !id) return await submit(userId, event.body ? JSON.parse(event.body) : {});
    if (method === 'GET' && id) return await state(userId, id);
    if (method === 'DELETE' && id) return await cancel(userId, id);
    return json(404, { message: 'Not found' });
  } catch (error) {
    console.error(error);
    return json(500, { message: 'Something went wrong.' });
  }
};
