/**
 * Lab session API. One Lambda handles every /lab route:
 *
 *   POST   /lab/sessions                start a Fargate session (or return the one already running)
 *   GET    /lab/sessions/{id}           status: starting | ready | stopped
 *   POST   /lab/sessions/{id}/exec      run a command, returns output + cwd + file map
 *   GET    /lab/sessions/{id}/tree      file map
 *   POST   /lab/sessions/{id}/verify    does a path exist, and as a file or folder
 *   POST   /lab/sessions/{id}/terminal  address of the live terminal page (served by the gateway)
 *   POST   /lab/sessions/{id}/desktop   start the Linux desktop, returns the address of its viewer
 *   POST   /lab/sessions/{id}/hunt/open     build a Key Hunt room on the student's computer
 *   POST   /lab/sessions/{id}/hunt/command  run a command in the room; checks unlock attempts here
 *   DELETE /lab/sessions/{id}           stop the session
 *
 * A student only ever reaches their own session: it is looked up by the user ID
 * from the verified JWT, never by anything in the request.
 */
import { DescribeNetworkInterfacesCommand, EC2Client } from '@aws-sdk/client-ec2';
import { DescribeTasksCommand, ECSClient, ListTasksCommand, RunTaskCommand, StopTaskCommand } from '@aws-sdk/client-ecs';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';
import { createHmac, randomBytes } from 'node:crypto';

import { createRoom, huntLevels, judgeUnlock } from './hunt-bundle.mjs';

const ecs = new ECSClient({});
const ec2 = new EC2Client({});
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const secrets = new SecretsManagerClient({});

const {
  TABLE_NAME,
  CLUSTER,
  TASK_DEFINITION,
  SUBNETS,
  SECURITY_GROUP,
  WEB_HOST,
  HUNT_SECRET_ARN,
  MAX_SESSIONS = '3',
  MAX_MINUTES = '30',
  IDLE_MINUTES = '10',
} = process.env;

const LAB_PORT = 8080;
const json = (statusCode, body) => ({
  statusCode,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

const keyFor = (userId) => ({ pk: `USER#${userId}`, sk: 'LAB#ACTIVE' });

async function getRecord(userId) {
  const { Item } = await db.send(new GetCommand({ TableName: TABLE_NAME, Key: keyFor(userId) }));
  return Item ?? null;
}

/** Second record, looked up by session ID, so the gateway can authorise a websocket. */
const sessionKey = (sessionId) => ({ pk: `SESSION#${sessionId}`, sk: 'LAB' });

async function dropRecord(userId, sessionId) {
  await db.send(new DeleteCommand({ TableName: TABLE_NAME, Key: keyFor(userId) }));
  if (sessionId) await db.send(new DeleteCommand({ TableName: TABLE_NAME, Key: sessionKey(sessionId) })).catch(() => {});
}

async function describeTask(taskArn) {
  const { tasks } = await ecs.send(new DescribeTasksCommand({ cluster: CLUSTER, tasks: [taskArn] }));
  return tasks?.[0] ?? null;
}

function privateIpOf(task) {
  return (
    task.attachments
      ?.find((a) => a.type === 'ElasticNetworkInterface')
      ?.details?.find((d) => d.name === 'privateIPv4Address')?.value ?? null
  );
}

async function publicIpOf(task) {
  const eni = task.attachments
    ?.find((a) => a.type === 'ElasticNetworkInterface')
    ?.details?.find((d) => d.name === 'networkInterfaceId')?.value;
  if (!eni) return null;
  const { NetworkInterfaces } = await ec2.send(new DescribeNetworkInterfacesCommand({ NetworkInterfaceIds: [eni] }));
  return NetworkInterfaces?.[0]?.Association?.PublicIp ?? null;
}

/** Calls the lab server inside the student's task, over HTTP with the session token. */
async function callLab(record, method, path, body, timeoutMs = 9000) {
  const res = await fetch(`http://${record.ip}:${LAB_PORT}${path}`, {
    method,
    headers: { 'x-session-token': record.token, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

/** Finds the caller's session and makes sure its task is running and reachable. */
async function liveSession(userId, sessionId) {
  const record = await getRecord(userId);
  if (!record || record.sessionId !== sessionId) return { error: json(404, { message: 'No such session' }) };
  const task = await describeTask(record.taskArn);
  if (!task || task.lastStatus === 'STOPPED' || task.lastStatus === 'DEPROVISIONING') {
    await dropRecord(userId, record.sessionId);
    return { error: json(410, { message: 'This session has ended', state: 'stopped' }) };
  }
  if (task.lastStatus !== 'RUNNING') return { record, state: 'starting' };
  if (!record.ip) {
    const ip = await publicIpOf(task);
    if (!ip) return { record, state: 'starting' };
    record.ip = ip;
    record.privateIp = privateIpOf(task);
    await db.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: keyFor(userId),
        UpdateExpression: 'SET ip = :ip, privateIp = :pip',
        ExpressionAttributeValues: { ':ip': ip, ':pip': record.privateIp ?? null },
      }),
    );
    // The gateway reads this copy to reach the task and check the session key.
    await db.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: { ...sessionKey(record.sessionId), token: record.token, privateIp: record.privateIp, expiresAt: record.expiresAt, ttl: record.ttl },
      }),
    );
  }
  return { record, state: 'running' };
}

async function startSession(userId) {
  const existing = await getRecord(userId);
  if (existing) {
    const task = await describeTask(existing.taskArn).catch(() => null);
    const alive = task && !['STOPPED', 'DEPROVISIONING'].includes(task.lastStatus ?? '');
    if (alive && existing.expiresAt > Date.now()) {
      return json(200, { sessionId: existing.sessionId, expiresAt: existing.expiresAt, resumed: true });
    }
    await dropRecord(userId, existing.sessionId);
  }

  const { taskArns } = await ecs.send(new ListTasksCommand({ cluster: CLUSTER, family: 'educloud-lab', desiredStatus: 'RUNNING' }));
  if ((taskArns?.length ?? 0) >= Number(MAX_SESSIONS)) {
    return json(429, { message: 'All practice computers are busy right now. Please try again in a few minutes.' });
  }

  const token = randomBytes(32).toString('hex'); // 64 hex characters
  const run = await ecs.send(
    new RunTaskCommand({
      cluster: CLUSTER,
      taskDefinition: TASK_DEFINITION,
      launchType: 'FARGATE',
      count: 1,
      networkConfiguration: {
        awsvpcConfiguration: {
          subnets: SUBNETS.split(','),
          securityGroups: [SECURITY_GROUP],
          assignPublicIp: 'ENABLED',
        },
      },
      overrides: {
        containerOverrides: [
          {
            name: 'lab',
            environment: [
              { name: 'SESSION_TOKEN', value: token },
              { name: 'MAX_MINUTES', value: MAX_MINUTES },
              { name: 'IDLE_MINUTES', value: IDLE_MINUTES },
            ],
          },
        ],
      },
    }),
  );
  const taskArn = run.tasks?.[0]?.taskArn;
  if (!taskArn) {
    console.error('RunTask failed', JSON.stringify(run.failures));
    return json(503, { message: 'Could not start a practice computer. Please try again.' });
  }

  const sessionId = randomBytes(12).toString('hex');
  const expiresAt = Date.now() + Number(MAX_MINUTES) * 60_000;
  await db.send(
    new PutCommand({
      TableName: TABLE_NAME,
      // `ttl` lets DynamoDB clean up the record even if the student never comes back.
      Item: { ...keyFor(userId), sessionId, taskArn, token, expiresAt, ttl: Math.floor(expiresAt / 1000) + 3600 },
    }),
  );
  return json(200, { sessionId, expiresAt, resumed: false });
}

// ---- Key Hunt. Each student's keys come from a secret, so they can't be worked out from the app.
const HUNT_BASE = '/home/student/.hunt';
const UNLOCK_PREFIX = '__EDUCLOUD_UNLOCK__ ';
const MAX_DISPLAY_LINES = 200;
let huntSecret = null;

async function studentKey(userId) {
  huntSecret ??= (await secrets.send(new GetSecretValueCommand({ SecretId: HUNT_SECRET_ARN }))).SecretString.trim();
  return createHmac('sha256', `hunt:${huntSecret}`).update(userId).digest('hex');
}

const levelOf = (id) => huntLevels.find((l) => l.id === id) ?? null;
const huntHome = (levelId) => `${HUNT_BASE}/${levelId}`;
/** "~/cabinet" as the app shows it, to the real folder inside this room (never outside it). */
const toRealCwd = (levelId, shown) => {
  const home = huntHome(levelId);
  const joined = shown === '~' || !shown ? home : shown.startsWith('~/') ? `${home}/${shown.slice(2)}` : home;
  const parts = [];
  for (const part of joined.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  const clean = `/${parts.join('/')}`;
  return clean === home || clean.startsWith(`${home}/`) ? clean : home;
};
const toShownCwd = (levelId, real) => {
  const home = huntHome(levelId);
  return real === home ? '~' : real.startsWith(`${home}/`) ? `~${real.slice(home.length)}` : '~';
};

async function huntOpen(record, userId, body) {
  const level = levelOf(body.levelId);
  if (!level) return json(404, { message: 'This room is not available.' });
  const room = createRoom(level, await studentKey(userId));
  const seeded = await callLab(record, 'POST', '/hunt/seed', { room: level.id, files: room.files }, 20000);
  if (seeded.status !== 200 || !seeded.data.ok) return json(502, { message: 'Could not build this room. Please try again.' });
  return json(200, { id: record.sessionId, levelId: level.id, user: 'student', cwd: '~', sandbox: 'container' });
}

async function huntCommand(record, userId, body) {
  const level = levelOf(body.levelId);
  if (!level) return json(404, { message: 'This room is not available.' });
  const command = typeof body.command === 'string' ? body.command.trim() : '';
  const cwd = toRealCwd(level.id, body.cwd);
  if (!command) return json(200, { lines: [], cwd: toShownCwd(level.id, cwd) });
  if (command === 'clear') return json(200, { lines: [], cwd: toShownCwd(level.id, cwd), clear: true });
  const ran = await callLab(record, 'POST', '/exec', { command, cwd, home: huntHome(level.id) }, 16000);
  if (ran.status !== 200) return json(ran.status, ran.data);

  let attempt = null;
  const shown = [];
  for (const text of String(ran.data.output ?? '').replace(/\r/g, '').split('\n')) {
    if (text.startsWith(UNLOCK_PREFIX)) attempt = Buffer.from(text.slice(UNLOCK_PREFIX.length), 'base64').toString('utf8');
    else shown.push(text);
  }
  if (attempt !== null && shown[shown.length - 1] === '') shown.pop();
  const lines = shown.slice(0, MAX_DISPLAY_LINES).map((text) => ({ kind: 'output', text }));
  if (shown.length > MAX_DISPLAY_LINES) lines.push({ kind: 'system', text: `… ${shown.length - MAX_DISPLAY_LINES} more lines. Narrow it down with grep, head or tail.` });
  if (ran.data.exitCode === 124 || ran.data.exitCode === 137) lines.push({ kind: 'system', text: 'Stopped: commands here must finish quickly.' });

  let unlocked;
  if (attempt !== null) {
    const key = createRoom(level, await studentKey(userId)).key;
    const verdict = judgeUnlock(level, key, attempt, Number.isInteger(body.hintsUsed) ? body.hintsUsed : 3);
    lines.push(...verdict.lines);
    unlocked = verdict.unlocked;
  }
  return json(200, { lines, cwd: toShownCwd(level.id, ran.data.cwd), unlocked });
}

export const handler = async (event) => {
  const userId = event.requestContext?.authorizer?.jwt?.claims?.sub;
  if (!userId) return json(401, { message: 'Unauthorized' });
  const method = event.requestContext.http.method;
  const sessionId = event.pathParameters?.id;
  const route = event.rawPath.split('/').filter(Boolean); // ['lab','sessions',id?,action?]
  const action = route[3];

  try {
    if (method === 'POST' && !sessionId) return await startSession(userId);

    const live = await liveSession(userId, sessionId);
    if (live.error) return live.error;

    if (method === 'GET' && !action) {
      if (live.state !== 'running') return json(200, { state: 'starting' });
      try {
        const { status } = await callLab(live.record, 'GET', '/health', undefined, 3000);
        return json(200, { state: status === 200 ? 'ready' : 'starting', expiresAt: live.record.expiresAt });
      } catch {
        return json(200, { state: 'starting' });
      }
    }

    if (method === 'DELETE' && !action) {
      await ecs
        .send(new StopTaskCommand({ cluster: CLUSTER, task: live.record.taskArn, reason: 'Student ended session' }))
        .catch(() => {});
      await dropRecord(userId, live.record.sessionId);
      return json(200, { state: 'stopped' });
    }

    if (live.state !== 'running') return json(409, { message: 'The practice computer is still starting', state: 'starting' });

    const body = event.body ? JSON.parse(event.body) : {};
    // The viewer pages are served by the gateway on the web app's own address.
    const viewer = (page) => ({
      url: `https://${WEB_HOST}/${page}/#lab=${live.record.sessionId}&key=${live.record.token}`,
      origin: `https://${WEB_HOST}`,
    });
    if (method === 'POST' && action === 'hunt' && route[4] === 'open') return await huntOpen(live.record, userId, body);
    if (method === 'POST' && action === 'hunt' && route[4] === 'command') return await huntCommand(live.record, userId, body);
    if (method === 'POST' && action === 'terminal') return json(200, viewer('terminal'));
    if (method === 'POST' && action === 'desktop') {
      const started = await callLab(live.record, 'POST', '/desktop/start', {}, 28000);
      if (started.status !== 200 || !started.data.ok) {
        return json(502, { message: started.data.message ?? 'The desktop did not start. Please try again.' });
      }
      return json(200, viewer('desktop'));
    }
    if (method === 'POST' && action === 'exec') {
      const result = await callLab(live.record, 'POST', '/exec', { command: body.command, cwd: body.cwd });
      if (result.status !== 200) return json(result.status, result.data);
      const tree = await callLab(live.record, 'GET', '/tree');
      return json(200, { ...result.data, fs: tree.data.fs });
    }
    if (method === 'GET' && action === 'tree') {
      const result = await callLab(live.record, 'GET', '/tree');
      return json(result.status, result.data);
    }
    if (method === 'POST' && action === 'verify') {
      const result = await callLab(live.record, 'POST', '/verify', { path: body.path });
      return json(result.status, result.data);
    }
    return json(404, { message: 'Not found' });
  } catch (error) {
    console.error(error);
    const timedOut = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    return json(timedOut ? 504 : 500, {
      message: timedOut ? 'The practice computer took too long to answer.' : 'Something went wrong.',
    });
  }
};
