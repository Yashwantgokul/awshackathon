/**
 * Shareable profile cards, two kinds from the same drawing:
 *
 *   GET    /card/{id}.svg   live card, drawn from the student's latest saved progress (public)
 *   GET    /me/card         the caller's card links, if they have made them
 *   POST   /me/card         make the links, and save a fresh static card to S3
 *   DELETE /me/card         take both cards down
 *   POST   /me/certificate  register a finished lab or course certificate, once the saved progress agrees
 *   GET    /verify/{id}     the public page a certificate's QR code opens
 *
 * The static card is a file in the sites bucket under live/_cards/. Site names cannot contain "_",
 * so a student's website can never overwrite it. A card exists only after its owner asks for one,
 * and its random id says nothing about who they are.
 */
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomBytes } from 'node:crypto';

import { cardFromState, certificateFor, renderCard } from './card-bundle.mjs';
import { CERT_ID, certificateId, studentName, verifyPage } from './certificate-verify.mjs';

const s3 = new S3Client({});
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const { TABLE_NAME, SITES_BUCKET, SITES_HOST } = process.env;
const CARD_ID = /^[a-f0-9]{24}$/;

const SVG_HEADERS = {
  'content-type': 'image/svg+xml; charset=utf-8',
  // Asks GitHub's image proxy and browsers to come back for a fresh drawing.
  'cache-control': 'no-cache, max-age=0',
  // The picture never runs anything, even when opened on its own.
  'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'",
  'x-content-type-options': 'nosniff',
};

const json = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const ownKey = (userId) => ({ pk: `USER#${userId}`, sk: 'CARD' });
const publicKey = (id) => ({ pk: `CARD#${id}`, sk: 'META' });
const objectKey = (id) => `live/_cards/${id}.svg`;
const get = async (Key) => (await db.send(new GetCommand({ TableName: TABLE_NAME, Key }))).Item ?? null;
const put = (Item) => db.send(new PutCommand({ TableName: TABLE_NAME, Item }));
const remove = (Key) => db.send(new DeleteCommand({ TableName: TABLE_NAME, Key }));
const savedState = async (userId) => (await get({ pk: `USER#${userId}`, sk: 'STATE' }))?.state ?? null;

const describe = (host, own) => ({
  card: own
    ? { staticUrl: `https://${SITES_HOST}/_cards/${own.cardId}.svg`, liveUrl: `https://${host}/card/${own.cardId}.svg`, updatedAt: own.updatedAt }
    : null,
});

async function liveCard(param) {
  const id = String(param ?? '').replace(/\.svg$/, '');
  const owner = CARD_ID.test(id) ? (await get(publicKey(id)))?.owner : null;
  const state = owner ? await savedState(owner) : null;
  if (!state) return { statusCode: 404, headers: { 'content-type': 'text/plain' }, body: 'This card does not exist.' };
  return { statusCode: 200, headers: SVG_HEADERS, body: renderCard(cardFromState(state), 'Live') };
}

const certKey = (id) => ({ pk: `CERT#${id}`, sk: 'META' });
const HTML_HEADERS = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'public, max-age=300',
  'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'",
  'x-content-type-options': 'nosniff',
};
const isRecord = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

/** The public page behind a certificate's QR code. */
async function verify(param) {
  const id = String(param ?? '').toUpperCase();
  const record = CERT_ID.test(id) ? await get(certKey(id)) : null;
  return { statusCode: record ? 200 : 404, headers: HTML_HEADERS, body: verifyPage(record ? { ...record, id } : null) };
}

/**
 * Registers a certificate, but only if the student's own saved progress says they finished it.
 * The same student and certificate always get the same ID, and the first issue date is kept.
 */
async function issue(userId, body) {
  const kind = body?.kind;
  const target = body?.id;
  if ((kind !== 'lesson' && kind !== 'course') || typeof target !== 'string' || target.length > 60) {
    return json(400, { message: 'Choose a lab or a course.' });
  }
  const state = await savedState(userId);
  if (!state) return json(409, { message: 'Your progress is not saved yet. Wait a few seconds, then try again.' });
  const completed = Array.isArray(state.completed) ? state.completed.filter((x) => typeof x === 'string') : [];
  const quizScores = {};
  if (isRecord(state.quizScores)) for (const [k, v] of Object.entries(state.quizScores)) if (typeof v === 'number' && Number.isFinite(v)) quizScores[k] = v;
  const certificate = certificateFor(kind, target, { completed, quizScores });
  if (!certificate) return json(403, { message: 'This certificate is not earned yet.' });

  const id = certificateId(userId, kind, target);
  const existing = await get(certKey(id));
  const issuedAt = existing?.issuedAt ?? Date.now();
  const name = studentName(isRecord(state.profile) ? state.profile.name : '');
  await put({ ...certKey(id), owner: userId, kind, name, title: certificate.title, detail: certificate.detail, issuedAt });
  return json(200, { certificate: { id, issuedAt } });
}

async function publish(userId, host) {
  const state = await savedState(userId);
  if (!state) return json(409, { message: 'Your progress is not saved yet. Wait a few seconds, then try again.' });
  const id = (await get(ownKey(userId)))?.cardId ?? randomBytes(12).toString('hex');
  const updatedAt = Date.now();
  const day = new Date(updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
  await s3.send(
    new PutObjectCommand({
      Bucket: SITES_BUCKET,
      Key: objectKey(id),
      Body: renderCard(cardFromState(state), `Saved ${day}`),
      ContentType: SVG_HEADERS['content-type'],
      CacheControl: SVG_HEADERS['cache-control'],
    }),
  );
  const own = { ...ownKey(userId), cardId: id, updatedAt };
  await put(own);
  await put({ ...publicKey(id), owner: userId });
  return json(200, describe(host, own));
}

async function unpublish(userId) {
  const own = await get(ownKey(userId));
  if (own) {
    await s3.send(new DeleteObjectCommand({ Bucket: SITES_BUCKET, Key: objectKey(own.cardId) }));
    await remove(publicKey(own.cardId));
    await remove(ownKey(userId));
  }
  return json(200, { card: null });
}

export const handler = async (event) => {
  const method = event.requestContext.http.method;
  try {
    if (method === 'GET' && event.rawPath?.startsWith('/verify/')) return await verify(event.pathParameters?.id);
    if (method === 'GET' && event.pathParameters?.id) return await liveCard(event.pathParameters.id);

    const userId = event.requestContext?.authorizer?.jwt?.claims?.sub;
    if (!userId) return json(401, { message: 'Unauthorized' });
    const host = event.requestContext.domainName;
    if (method === 'GET') return json(200, describe(host, await get(ownKey(userId))));
    if (method === 'POST' && event.rawPath === '/me/certificate') return await issue(userId, JSON.parse(event.body ?? '{}'));
    if (method === 'POST') return await publish(userId, host);
    if (method === 'DELETE') return await unpublish(userId);
    return json(404, { message: 'Not found' });
  } catch (error) {
    console.error(error);
    return json(500, { message: 'Something went wrong.' });
  }
};
