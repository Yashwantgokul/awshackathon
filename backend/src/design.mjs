/**
 * System Design Lab API. Each student's live system runs on the test bench machine (EC2), which
 * is only on while someone is using it:
 *
 *   POST   /design/live               start a system; wakes the bench if it is stopped
 *   GET    /design/live/{id}          live state and measurements
 *   POST   /design/live/{id}/design   deploy new choices
 *   POST   /design/live/{id}/traffic  set the crowd
 *   POST   /design/live/{id}/check    run the graded peak-traffic check
 *   DELETE /design/live/{id}          stop and delete everything
 *
 * A system belongs to the signed-in student who started it. While the bench is waking up, the
 * system shows as "starting" and is created on the bench as soon as it answers.
 *
 * The bench's session token and the live site's key stay on the server: the token here, the key
 * in a record only the gateway reads when it serves /live/<id>/.
 */
import { DescribeInstancesCommand, EC2Client, StartInstancesCommand } from '@aws-sdk/client-ec2';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';
import { randomBytes } from 'node:crypto';

const ec2 = new EC2Client({});
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const secrets = new SecretsManagerClient({});
const { TABLE_NAME, DESIGN_INSTANCE_ID, DESIGN_SECRET_ARN, WEB_HOST } = process.env;
const PORT = 8787;
const SESSION_MS = 25 * 60_000;
// A first boot installs Docker and builds the images, which takes a few minutes.
const WAKE_LIMIT_MS = 10 * 60_000;
const ID = /^[a-f0-9]{24}$/;
const ENDED = 'This live system has ended. Start it again.';

const json = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const keyFor = (id) => ({ pk: `DESIGN#${id}`, sk: 'LIVE' });
const routeKey = (upstreamId) => ({ pk: `LIVE#${upstreamId}`, sk: 'ROUTE' });
const remove = (Key) => db.send(new DeleteCommand({ TableName: TABLE_NAME, Key }));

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

async function machine() {
  const { Reservations } = await ec2.send(new DescribeInstancesCommand({ InstanceIds: [DESIGN_INSTANCE_ID] }));
  return Reservations?.[0]?.Instances?.[0] ?? null;
}

/** The bench's addresses once it is up and answering; starts it if it is stopped. */
async function readyBench() {
  const instance = await machine();
  if (!instance) return null;
  const state = instance.State?.Name;
  if (state === 'stopped') {
    await ec2.send(new StartInstancesCommand({ InstanceIds: [DESIGN_INSTANCE_ID] })).catch(() => {});
    return null;
  }
  if (state !== 'running' || !instance.PublicIpAddress) return null;
  const health = await bench(instance.PublicIpAddress, 'GET', '/health', undefined, undefined, 2500);
  return health?.status === 200 ? { publicIp: instance.PublicIpAddress, privateIp: instance.PrivateIpAddress } : null;
}

/** Saves a record that must still exist. False if the student stopped the system meanwhile. */
async function update(record) {
  try {
    await db.send(new PutCommand({ TableName: TABLE_NAME, Item: record, ConditionExpression: 'attribute_exists(pk)' }));
    return true;
  } catch (error) {
    if (error.name === 'ConditionalCheckFailedException') return false;
    throw error;
  }
}

/** A state for the moments when the bench has nothing to report: waking up, failed or ended. */
function placeholder(record, id, status, error) {
  return {
    id,
    scenarioId: record.scenarioId,
    status,
    url: '',
    steps: [
      { id: 'wake', label: 'Waking the test machine', state: 'active' },
      { id: 'build', label: 'Starting your servers and data', state: 'pending' },
    ],
    decisions: null,
    pending: null,
    level: 'calm',
    expiresAt: record.createdAt + SESSION_MS,
    error,
    traffic: { perSecond: 0, inflight: 0 },
    series: [],
    recent: { good: 0, slow: 0, failed: 0 },
    db: null,
    cache: null,
    truth: null,
    components: [],
    events: [],
    check: { status: 'idle' },
  };
}

/** What the app sees: our id, and the live site's full public address. */
const view = (data, id) => ({ ...data, id, url: `https://${WEB_HOST}${data.url}` });

/**
 * Creates the student's system on the bench. Returns { waiting } while the machine is not ready,
 * { refused } when it will not run this design, and {} once the system exists.
 */
async function connect(record, id) {
  const ready = await readyBench();
  if (!ready) return { waiting: true };
  const sent = await bench(
    ready.publicIp,
    'POST',
    '/v1/design/live',
    { scenarioId: record.scenarioId, studentKey: record.owner, decisions: record.decisions },
    undefined,
    15000,
  );
  if (!sent) return { waiting: true };
  if (sent.status !== 201) {
    if (sent.data.error === 'images_missing' || sent.data.error === 'docker_down') return { waiting: true };
    return { refused: { status: sent.status, message: sent.data.message ?? 'The test bench could not run this design.' } };
  }
  const { id: upstreamId, token, proxyKey } = sent.data;
  await db.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        ...routeKey(upstreamId),
        privateIp: ready.privateIp,
        proxyKey,
        // A little past the system's own limit; the bench ends the session itself.
        expiresAt: Date.now() + SESSION_MS + 5 * 60_000,
        ttl: record.ttl,
      },
    }),
  );
  Object.assign(record, { upstreamId, upstreamToken: token, publicIp: ready.publicIp });
  if (!(await update(record))) {
    await bench(ready.publicIp, 'DELETE', `/v1/design/live/${upstreamId}`, undefined, token, 6000);
    await remove(routeKey(upstreamId));
    return { refused: { status: 404, message: ENDED } };
  }
  return {};
}

async function start(userId, body) {
  const { scenarioId, decisions } = body;
  if (typeof scenarioId !== 'string' || scenarioId.length > 64 || (decisions !== undefined && (typeof decisions !== 'object' || decisions === null))) {
    return json(400, { message: 'That design is not valid.' });
  }
  const id = randomBytes(12).toString('hex');
  const record = {
    ...keyFor(id),
    owner: userId,
    scenarioId,
    decisions,
    createdAt: Date.now(),
    ttl: Math.floor(Date.now() / 1000) + 3 * 3600,
  };
  // DynamoDB cannot store "undefined".
  if (decisions === undefined) delete record.decisions;
  await db.send(new PutCommand({ TableName: TABLE_NAME, Item: record }));
  // Wakes the machine now, so it is warming while the student waits.
  const { refused } = await connect(record, id);
  if (refused) {
    await remove(keyFor(id));
    return json(refused.status, { message: refused.message });
  }
  return json(201, { id });
}

async function state(record, id) {
  if (record.failure) return json(200, placeholder(record, id, 'failed', record.failure));
  if (!record.upstreamId) {
    const { waiting, refused } = await connect(record, id);
    const slow = waiting && Date.now() - record.createdAt > WAKE_LIMIT_MS;
    if (refused || slow) {
      record.failure = refused?.message ?? 'The test machine did not start. Try again in a few minutes.';
      await update(record);
      return json(200, placeholder(record, id, 'failed', record.failure));
    }
    if (waiting) return json(200, placeholder(record, id, 'starting'));
  }
  return forward(record, id, 'GET', '');
}

/** Sends one request about an existing system to the bench. */
async function forward(record, id, method, action, body) {
  if (!record.upstreamId) return json(409, { message: 'Your system is still starting.' });
  const sent = await bench(record.publicIp, method, `/v1/design/live/${record.upstreamId}${action}`, body, record.upstreamToken, 15000);
  const gone = sent ? sent.status === 404 : (await machine())?.State?.Name !== 'running';
  if (gone) return method === 'GET' ? json(200, placeholder(record, id, 'ended')) : json(404, { message: ENDED });
  if (!sent) return json(503, { message: 'Could not reach your live system. Try again.' });
  if (sent.status !== 200) return json(sent.status, { message: sent.data.message ?? 'The test bench had a problem. Try again.' });
  return json(200, view(sent.data, id));
}

async function stop(record, id) {
  if (record.upstreamId) {
    await bench(record.publicIp, 'DELETE', `/v1/design/live/${record.upstreamId}`, undefined, record.upstreamToken, 8000);
    await remove(routeKey(record.upstreamId));
  }
  await remove(keyFor(id));
  return json(200, { ok: true });
}

async function get(id, userId) {
  if (!ID.test(id)) return null;
  const { Item } = await db.send(new GetCommand({ TableName: TABLE_NAME, Key: keyFor(id) }));
  return Item && Item.owner === userId ? Item : null;
}

function parse(text) {
  try {
    const value = text ? JSON.parse(text) : {};
    return typeof value === 'object' && value !== null && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

export const handler = async (event) => {
  const userId = event.requestContext?.authorizer?.jwt?.claims?.sub;
  if (!userId) return json(401, { message: 'Unauthorized' });
  const method = event.requestContext.http.method;
  const id = event.pathParameters?.id;
  // The part after the id: "/design", "/traffic", "/check" or nothing.
  const action = id ? (event.rawPath.split(`/design/live/${id}`)[1] ?? '') : '';
  try {
    const body = method === 'POST' ? parse(event.body) : {};
    if (!body) return json(400, { message: 'That request is not valid.' });
    if (!id) return method === 'POST' ? await start(userId, body) : json(404, { message: 'Not found' });

    const record = await get(id, userId);
    // Stopping something that is already gone has done its job.
    if (!record) return method === 'DELETE' ? json(200, { ok: true }) : json(404, { message: ENDED });
    if (method === 'GET' && !action) return await state(record, id);
    if (method === 'DELETE' && !action) return await stop(record, id);
    if (method === 'POST' && ['/design', '/traffic', '/check'].includes(action)) return await forward(record, id, 'POST', action, body);
    return json(404, { message: 'Not found' });
  } catch (error) {
    console.error(error);
    return json(500, { message: 'Something went wrong.' });
  }
};
