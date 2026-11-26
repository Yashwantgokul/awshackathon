/**
 * Student website publishing. Same three steps as the app's SiteDeployService:
 *
 *   POST   /sites/deploy/start     check the file list, return signed S3 upload URLs
 *   (the app uploads each file straight to S3)
 *   POST   /sites/deploy/commit    check the uploaded files, publish a new version
 *   GET    /sites                  the caller's sites
 *   POST   /sites/{id}/rollback    make an earlier version live
 *   DELETE /sites/{id}             unpublish
 *
 * Sites are served by a separate CloudFront address from the app, so a student's page can
 * never read the app's data. Live files sit in S3 under live/<site>/.
 */
import { CopyObjectCommand, DeleteObjectsCommand, GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomBytes } from 'node:crypto';

import { CONTENT_TYPES, contentProblem, extensionOf, manifestProblem, phishingReasons, SITE_LIMITS, siteNameProblem } from './sites-rules.mjs';

const s3 = new S3Client({});
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const { TABLE_NAME, SITES_BUCKET, SITES_HOST } = process.env;
const STAGING_SECONDS = 600;

const BADGE = '<div style="all:initial;display:block;padding:10px;text-align:center;font:12px system-ui,sans-serif;color:#5f5e66;background:#f3f3f2">Student project on Uptime</div>';

const json = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const siteUrl = (name) => `https://${SITES_HOST}/${name}/`;
const today = () => new Date().toISOString().slice(0, 10);
const siteKey = (name) => ({ pk: `SITE#${name}`, sk: 'META' });
const markerKey = (userId, name) => ({ pk: `USER#${userId}`, sk: `SITE#${name}` });
const counterKey = (userId) => ({ pk: `USER#${userId}`, sk: `DEPLOYS#${today()}` });
const get = async (Key) => (await db.send(new GetCommand({ TableName: TABLE_NAME, Key }))).Item ?? null;

const describe = (name, site) => ({
  siteId: name,
  url: siteUrl(name),
  status: site.status,
  liveVersion: site.liveVersion,
  versions: [...site.versions].reverse().map(({ reasons, ...v }) => v),
});

async function listKeys(prefix) {
  const keys = [];
  let token;
  do {
    const page = await s3.send(new ListObjectsV2Command({ Bucket: SITES_BUCKET, Prefix: prefix, ContinuationToken: token }));
    keys.push(...(page.Contents ?? []).map((o) => o.Key));
    token = page.NextContinuationToken;
  } while (token);
  return keys;
}

async function deleteKeys(keys) {
  for (let i = 0; i < keys.length; i += 1000) {
    await s3.send(new DeleteObjectsCommand({ Bucket: SITES_BUCKET, Delete: { Objects: keys.slice(i, i + 1000).map((Key) => ({ Key })) } }));
  }
}

/** Copies a stored version into live/<site>/, adding the "Student project" footer to pages. */
async function makeLive(name, version) {
  const from = `versions/${name}/${version}/`;
  const to = `live/${name}/`;
  const files = await listKeys(from);
  const old = await listKeys(to);
  for (const key of files) {
    const rel = key.slice(from.length);
    if (extensionOf(rel) === '.html') {
      const obj = await s3.send(new GetObjectCommand({ Bucket: SITES_BUCKET, Key: key }));
      let html = await obj.Body.transformToString('utf-8');
      html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, `${BADGE}</body>`) : html + BADGE;
      await s3.send(new PutObjectCommand({ Bucket: SITES_BUCKET, Key: to + rel, Body: html, ContentType: CONTENT_TYPES['.html'] }));
    } else {
      await s3.send(new CopyObjectCommand({ Bucket: SITES_BUCKET, CopySource: `${SITES_BUCKET}/${encodeURIComponent(key).replace(/%2F/g, '/')}`, Key: to + rel, ContentType: CONTENT_TYPES[extensionOf(rel)], MetadataDirective: 'REPLACE' }));
    }
  }
  const keep = new Set(files.map((k) => to + k.slice(from.length)));
  await deleteKeys(old.filter((k) => !keep.has(k)));
}

async function start(userId, body) {
  const nameProblem = siteNameProblem(body.siteName);
  if (nameProblem) throw new HttpError(400, 'bad_site_name', nameProblem);
  const listProblem = manifestProblem(body.files);
  if (listProblem) throw new HttpError(400, 'bad_files', listProblem);

  const existing = await get(siteKey(body.siteName));
  if (existing && existing.owner !== userId) throw new HttpError(409, 'site_taken', 'That site name is taken. Try another.');
  const used = (await get(counterKey(userId)))?.count ?? 0;
  if (used >= SITE_LIMITS.deploysPerDay) throw new HttpError(429, 'deploy_limit', 'You have reached 10 deploys today. Try again tomorrow.');

  const deployId = randomBytes(12).toString('hex');
  const files = body.files.map((f) => ({ path: f.path, size: f.size, contentType: CONTENT_TYPES[extensionOf(f.path)] }));
  await db.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: { pk: `DEPLOY#${deployId}`, sk: 'META', owner: userId, siteName: body.siteName, files, ttl: Math.floor(Date.now() / 1000) + 3600 },
    }),
  );
  const uploads = await Promise.all(
    files.map(async (f) => ({
      path: f.path,
      contentType: f.contentType,
      url: await getSignedUrl(
        s3,
        new PutObjectCommand({ Bucket: SITES_BUCKET, Key: `staging/${deployId}/${f.path}`, ContentType: f.contentType, ContentLength: f.size }),
        { expiresIn: STAGING_SECONDS },
      ),
    })),
  );
  return { deployId, uploads };
}

async function commit(userId, body) {
  const deploy = typeof body.deployId === 'string' && /^[a-f0-9]{24}$/.test(body.deployId) ? await get({ pk: `DEPLOY#${body.deployId}`, sk: 'META' }) : null;
  if (!deploy || deploy.owner !== userId) throw new HttpError(404, 'no_deploy', 'This deploy expired. Try again.');
  const staging = `staging/${body.deployId}/`;
  const cleanup = () => listKeys(staging).then(deleteKeys).catch(() => {});

  let size = 0;
  const html = [];
  for (const file of deploy.files) {
    const head = await s3.send(new HeadObjectCommand({ Bucket: SITES_BUCKET, Key: staging + file.path })).catch(() => null);
    if (!head) throw new HttpError(400, 'missing_file', `"${file.path}" was not uploaded.`);
    if (head.ContentLength !== file.size) {
      await cleanup();
      throw new HttpError(400, 'size_mismatch', `"${file.path}" does not match its declared size.`);
    }
    const obj = await s3.send(new GetObjectCommand({ Bucket: SITES_BUCKET, Key: staging + file.path }));
    const buffer = Buffer.from(await obj.Body.transformToByteArray());
    const problem = contentProblem(file.path, buffer);
    if (problem) {
      await cleanup();
      throw new HttpError(400, 'bad_content', problem);
    }
    size += buffer.length;
    if (extensionOf(file.path) === '.html') html.push(buffer.toString('utf8'));
  }

  const name = deploy.siteName;
  const taken = await get(siteKey(name));
  if (taken && taken.owner !== userId) {
    await cleanup();
    throw new HttpError(409, 'site_taken', 'That site name is taken. Try another.');
  }
  const site = taken ?? { ...siteKey(name), owner: userId, status: 'offline', liveVersion: null, versions: [], createdAt: Date.now() };
  const reasons = phishingReasons(html);
  const held = reasons.length > 0;
  const version = (site.versions.at(-1)?.version ?? 0) + 1;

  // Keep the checked version, then publish it unless it was held for review.
  for (const file of deploy.files) {
    await s3.send(new CopyObjectCommand({ Bucket: SITES_BUCKET, CopySource: `${SITES_BUCKET}/${encodeURIComponent(staging + file.path).replace(/%2F/g, '/')}`, Key: `versions/${name}/${version}/${file.path}` }));
  }
  site.versions.push({ version, fileCount: deploy.files.length, sizeBytes: size, deployedAt: Date.now(), status: held ? 'held' : 'published', reasons });
  if (held) {
    if (site.liveVersion === null) site.status = 'held';
  } else {
    await makeLive(name, version);
    site.liveVersion = version;
    site.status = 'live';
  }
  await db.send(new PutCommand({ TableName: TABLE_NAME, Item: site }));
  await db.send(new PutCommand({ TableName: TABLE_NAME, Item: { ...markerKey(userId, name), name } }));
  await db.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: counterKey(userId),
      UpdateExpression: 'ADD #c :one SET #t = :ttl',
      ExpressionAttributeNames: { '#c': 'count', '#t': 'ttl' },
      ExpressionAttributeValues: { ':one': 1, ':ttl': Math.floor(Date.now() / 1000) + 172800 },
    }),
  );
  await db.send(new DeleteCommand({ TableName: TABLE_NAME, Key: { pk: `DEPLOY#${body.deployId}`, sk: 'META' } }));
  await cleanup();
  return { siteId: name, url: siteUrl(name), version, status: held ? 'held' : 'live', reasons };
}

async function ownedSite(userId, name) {
  const site = typeof name === 'string' ? await get(siteKey(name)) : null;
  if (!site || site.owner !== userId) throw new HttpError(404, 'no_site', 'This site was not found.');
  return site;
}

async function list(userId) {
  const { Items = [] } = await db.send(
    new QueryCommand({ TableName: TABLE_NAME, KeyConditionExpression: 'pk = :pk AND begins_with(sk, :p)', ExpressionAttributeValues: { ':pk': `USER#${userId}`, ':p': 'SITE#' } }),
  );
  const sites = await Promise.all(Items.map((m) => get(siteKey(m.name)).then((s) => (s ? describe(m.name, s) : null))));
  return { sites: sites.filter(Boolean) };
}

export const handler = async (event) => {
  const userId = event.requestContext?.authorizer?.jwt?.claims?.sub;
  if (!userId) return json(401, { message: 'Unauthorized' });
  const method = event.requestContext.http.method;
  const path = event.rawPath;
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    if (method === 'POST' && path === '/sites/deploy/start') return json(200, await start(userId, body));
    if (method === 'POST' && path === '/sites/deploy/commit') return json(200, await commit(userId, body));
    if (method === 'GET' && path === '/sites') return json(200, await list(userId));

    const name = event.pathParameters?.id;
    if (method === 'POST' && path.endsWith('/rollback')) {
      const site = await ownedSite(userId, name);
      const target = site.versions.find((v) => v.version === body.version);
      if (!target || target.status !== 'published') throw new HttpError(400, 'bad_version', 'That version cannot be made live.');
      await makeLive(name, target.version);
      site.liveVersion = target.version;
      site.status = 'live';
      await db.send(new PutCommand({ TableName: TABLE_NAME, Item: site }));
      return json(200, describe(name, site));
    }
    if (method === 'DELETE') {
      const site = await ownedSite(userId, name);
      await listKeys(`live/${name}/`).then(deleteKeys);
      site.liveVersion = null;
      site.status = 'offline';
      await db.send(new PutCommand({ TableName: TABLE_NAME, Item: site }));
      return json(200, { ok: true });
    }
    return json(404, { error: 'not_found', message: 'Not found.' });
  } catch (error) {
    if (error instanceof HttpError) return json(error.status, { error: error.code, message: error.message });
    console.error(error);
    return json(500, { error: 'server_error', message: 'Something went wrong.' });
  }
};
