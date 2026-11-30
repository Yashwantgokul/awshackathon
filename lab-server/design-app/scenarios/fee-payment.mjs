import { randomUUID } from 'node:crypto';

import { createContext } from '../lib/stores.mjs';
import { createGate, HttpError, readJson, sendJson, sleep } from '../lib/web.mjs';
import { page } from './fee-payment-page.mjs';

const FEE = 48_500;
const REPLY_MS = 1500;
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;

async function seed(db) {
  await db.query(`
    CREATE TABLE fee_round (id int PRIMARY KEY, round int NOT NULL);
    INSERT INTO fee_round VALUES (1, 1);
    CREATE TABLE fee_bank (
      id uuid PRIMARY KEY,
      round int NOT NULL,
      invoice uuid NOT NULL,
      submitted_at timestamptz NOT NULL DEFAULT clock_timestamp(),
      settles_at timestamptz NOT NULL,
      background boolean NOT NULL,
      confirmed boolean NOT NULL DEFAULT false
    );
    CREATE INDEX fee_invoice ON fee_bank(round, invoice);
    CREATE INDEX fee_worker ON fee_bank(settles_at) WHERE background AND NOT confirmed;
    -- The portal's own record of each invoice it sent to the bank. Its primary key is the
    -- "UNIQUE(invoice)" guard: a second request for the same invoice cannot insert a row.
    CREATE TABLE fee_portal (
      round int NOT NULL,
      invoice uuid NOT NULL,
      bank_id uuid NOT NULL,
      PRIMARY KEY (round, invoice)
    );
  `);
}

async function currentRound(db) {
  return (await db.query('SELECT round FROM fee_round WHERE id = 1')).rows[0].round;
}

async function receipt(db, round, invoice) {
  const { rows } = await db.query(`
    SELECT id, confirmed, settles_at <= now() AS charged
    FROM fee_bank WHERE round = $1 AND invoice = $2 ORDER BY submitted_at, id
  `, [round, invoice]);
  return { attempts: rows.map(({ id, confirmed, charged }) => ({ reference: id, charged, confirmed })) };
}

/** How many of tonight's latest invoices the live board shows. */
const BOARD_SIZE = 144;

/**
 * Tonight's latest invoices for the live board, oldest first, one letter each:
 * w = the bank is still working on it, p = paid once, x = charged more than once.
 */
async function board(db) {
  const { rows } = await db.query(`
    WITH invoices AS (
      SELECT invoice, min(submitted_at) AS first,
        count(*) FILTER (WHERE settles_at <= now())::int AS charges,
        bool_or(confirmed) AS confirmed
      FROM fee_bank WHERE round = (SELECT round FROM fee_round WHERE id = 1) GROUP BY invoice
    ), latest AS (SELECT * FROM invoices ORDER BY first DESC LIMIT ${BOARD_SIZE})
    SELECT
      (SELECT coalesce(string_agg(CASE WHEN charges > 1 THEN 'x' WHEN charges = 1 AND confirmed THEN 'p' ELSE 'w' END
        || left(invoice::text, 8), ',' ORDER BY first), '') FROM latest) AS squares,
      (SELECT count(*) FILTER (WHERE charges = 1 AND confirmed)::int FROM invoices) AS paid,
      (SELECT count(*) FILTER (WHERE charges > 1)::int FROM invoices) AS twice,
      (SELECT count(*) FILTER (WHERE NOT (charges = 1 AND confirmed) AND charges <= 1)::int FROM invoices) AS working,
      (SELECT coalesce(sum(greatest(0, charges - 1)), 0)::int FROM invoices) AS extra
  `);
  const row = rows[0];
  return {
    squares: row.squares ? row.squares.split(',').map((s) => ({ state: s[0], id: s.slice(1) })) : [],
    paid: row.paid,
    twice: row.twice,
    working: row.working,
    extraRupees: row.extra * FEE,
  };
}

/** How long "Synchronous, 3 s timeout" waits before it gives up on the bank. */
const DEADLINE_MS = 3000;

function api({ db, env }) {
  // Where a second tap is stopped: nowhere, in the browser only, at the bank, or in the portal DB.
  const guard = ['new', 'button', 'key', 'unique'].includes(env.RETRIES) ? env.RETRIES : 'new';
  // How the portal calls the bank: hold the request, hold it with a deadline, or reply 202 at once.
  const calling = ['wait', 'deadline', 'timeout'].includes(env.WAITING) ? env.WAITING : 'wait';
  const background = calling === 'timeout';
  const confirmOnRead = background && env.CONFIRM === 'onread';
  const slots = env.SLOTS === '64' ? 64 : 16;
  const holdSlot = createGate(slots, { maxWaitMs: 5000, maxQueue: slots * 5 });
  // The student trying the live site gets their own small lane, so the crowd filling the portal
  // never stops them reaching the bank and feeling the double charge. The crowd never uses it,
  // so the check measures the same thing.
  const yourSlot = createGate(4, { maxWaitMs: 20000, maxQueue: 8 });

  const ledger = async (round, invoice) => {
    // "Confirm on read": nobody confirms in the background, so the receipt check does it.
    if (confirmOnRead) {
      await db.query(
        'UPDATE fee_bank SET confirmed = true WHERE round = $1 AND invoice = $2 AND background AND NOT confirmed AND settles_at <= now()',
        [round, invoice],
      );
    }
    return receipt(db, round, invoice);
  };
  const settled = (attempts) => attempts.length > 0 && attempts.every((a) => a.confirmed);

  /** Sends one payment to the bank (or not, if the guard stops it). Resolves to the reply to send. */
  async function charge(round, invoice, speed) {
    const bankId = guard === 'key' ? invoice : randomUUID();
    if (guard === 'unique') {
      const { rows } = await db.query(
        'INSERT INTO fee_portal (round, invoice, bank_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING bank_id',
        [round, invoice, bankId],
      );
      if (!rows.length) {
        // The invoice is already with the bank: answer from the ledger and do not charge again.
        const { attempts } = await ledger(round, invoice);
        return { status: settled(attempts) ? 200 : 202, attempts };
      }
    }
    let response;
    try {
      response = await fetch('http://bank:3000/pay', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: bankId, round, invoice, background, speed }),
        signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) throw new HttpError(503, 'The bank is busy. Check your receipt before retrying.');
    } catch (error) {
      // The bank never took it, so the invoice may be paid later.
      if (guard === 'unique') {
        await db.query('DELETE FROM fee_portal WHERE round = $1 AND invoice = $2 AND bank_id = $3', [round, invoice, bankId]).catch(() => {});
      }
      throw error instanceof HttpError ? error : new HttpError(503, 'Could not reach the bank. Check your receipt before retrying.');
    }
    const { reference, remainingMs } = await response.json();
    await sleep(background ? Math.min(REPLY_MS, remainingMs) : remainingMs);
    if (!background) {
      await db.query('UPDATE fee_bank SET confirmed = true WHERE id = $1 AND settles_at <= now()', [reference]);
    }
    const { attempts } = await ledger(round, invoice);
    const confirmed = attempts.some((attempt) => attempt.reference === reference && attempt.confirmed);
    return { status: confirmed ? 200 : 202, attempts };
  }

  return async (req, res, url) => {
    if (req.method === 'GET' && url.pathname === '/api/invoice') {
      return sendJson(res, 200, {
        invoice: randomUUID(),
        round: await currentRound(db),
        fee: FEE,
        guard,
        calling,
        confirm: confirmOnRead ? 'onread' : background ? 'worker' : null,
        slots,
        background,
        safe: guard === 'key' || guard === 'unique',
      });
    }
    if (req.method === 'GET' && url.pathname === '/api/board') {
      return sendJson(res, 200, await board(db));
    }
    const lookup = req.method === 'GET' && url.pathname === '/api/receipt';
    if (!lookup && (req.method !== 'POST' || url.pathname !== '/api/pay')) return false;

    const body = lookup ? Object.fromEntries(url.searchParams) : await readJson(req, 1024);
    const round = Number(body.round);
    const { invoice } = body;
    if (typeof invoice !== 'string' || !UUID.test(invoice) || !Number.isInteger(round)) {
      throw new HttpError(400, 'Open a new sample invoice.');
    }
    if (round !== await currentRound(db)) throw new HttpError(409, 'A new practice round is open. Load a fresh invoice.');
    if (lookup) return sendJson(res, 200, await ledger(round, invoice));

    const pay = async () => {
      const work = charge(round, invoice, body.speed);
      if (calling !== 'deadline') {
        const reply = await work;
        return sendJson(res, reply.status, { attempts: reply.attempts });
      }
      // Gives up on the bank after 3 s, but the bank keeps the payment. The request (and its
      // slot) still waits for the bank, as a real server thread would.
      work.catch(() => {});
      const reply = await Promise.race([work, sleep(DEADLINE_MS).then(() => null)]);
      if (reply) return sendJson(res, reply.status, { attempts: reply.attempts });
      sendJson(res, 504, { error: 'Payment timed out. Please try again.' });
      await work.catch(() => {});
      return undefined;
    };
    if (background) return pay();
    return (req.headers['x-visitor'] === 'you' ? yourSlot : holdSlot)(req, pay);
  };
}

async function bank({ serve }) {
  const { db } = createContext();
  serve(async (req, res, url) => {
    if (req.method === 'GET' && url.pathname === '/health') return sendJson(res, 200, { ok: true });
    if (req.method !== 'POST' || url.pathname !== '/pay') return false;
    const { id, invoice, round, background, speed } = await readJson(req, 1024);
    const delay = speed === 'slow' ? 7400 : speed === 'busy' ? 4800 : 850;
    // The gateway records the charge schedule once. Losing an HTTP response cannot cancel it.
    const { rows: [payment] } = await db.query(`
      INSERT INTO fee_bank (id, round, invoice, settles_at, background)
      VALUES ($1, $2, $3, clock_timestamp() + $4 * interval '1 millisecond', $5)
      ON CONFLICT (id) DO UPDATE SET id = EXCLUDED.id
      WHERE fee_bank.round = EXCLUDED.round AND fee_bank.invoice = EXCLUDED.invoice
      RETURNING id AS reference, greatest(0, ceil(extract(epoch FROM (settles_at - clock_timestamp())) * 1000))::int AS "remainingMs"
    `, [id, round, invoice, delay, background]);
    if (!payment) throw new HttpError(409, 'Payment ID belongs to another invoice.');
    return sendJson(res, 200, payment);
  });
}

function worker({ db }) {
  async function reconcile() {
    try {
      await db.query('UPDATE fee_bank SET confirmed = true WHERE background AND NOT confirmed AND settles_at <= now()');
    } catch {
      // The ledger survives a temporary database outage. Try again on the next pass.
    } finally {
      setTimeout(reconcile, 300);
    }
  }
  void reconcile();
}

async function startRound(db, state, { say }) {
  await db.query('UPDATE fee_round SET round = round + 1 WHERE id = 1');
  state.truth = { ...state.truth, doubleCharged: 0, overcharged: 0, paid: 0, pending: 0 };
  say('info', 'A fresh fee window is open. New invoices and charges count toward this round.');
}

const crowd = {
  goodMs: 6000,
  patienceMs: 16000,
  journeyLimitMs: 22000,
  async journey(visit, { level }) {
    const setup = await visit.send('GET', '/api/invoice');
    if (setup.status !== 200) return 'failed';
    const { round, invoice } = setup.json;
    const speed = level === 'peak' ? 'slow' : level === 'busy' ? 'busy' : 'normal';
    const body = { round, invoice, speed };
    let firstAnswerMs = Infinity;
    const pay = async (retry = true) => {
      const result = await visit.send('POST', '/api/pay', { body }).catch(() => null);
      if (result?.status === 200 || result?.status === 202) firstAnswerMs = Math.min(firstAnswerMs, visit.elapsed());
      // "Payment timed out. Please try again." Almost everyone does, once.
      else if (result?.status === 504 && retry) {
        await visit.wait(1000);
        await pay(false);
      }
    };
    const first = pay();
    // Some students tap again even after seeing Pending. The bank must still charge once.
    if (level !== 'calm' && parseInt(invoice[0], 16) < 6) {
      await visit.wait(3400);
      await Promise.all([first, pay()]);
    } else {
      await first;
    }
    if (!Number.isFinite(firstAnswerMs)) return 'failed';
    // A pending receipt can wait until the expected settlement before polling.
    // The manual portal still updates the bank ledger while the student waits.
    const firstReceiptMs = speed === 'slow' ? 8000 : speed === 'busy' ? 5300 : 1200;
    await visit.wait(Math.max(0, firstReceiptMs - visit.elapsed()));
    const path = '/api/receipt?round=' + round + '&invoice=' + invoice;
    while (visit.elapsed() < 21000) {
      const result = await visit.send('GET', path, { timeoutMs: 3500 }).catch(() => null);
      if (!result) {
        await visit.wait(1500);
        continue;
      }
      if (result.status !== 200) return 'failed';
      const attempts = result.json.attempts;
      if (attempts.filter((attempt) => attempt.charged).length > 1) return 'failed';
      if (attempts.length && attempts.every((attempt) => attempt.confirmed)) {
        return firstAnswerMs <= 6000 ? 'good' : 'slow';
      }
      await visit.wait(1500);
    }
    return 'failed';
  },
  async truth(db) {
    const { rows: [row] } = await db.query(`
      WITH invoices AS (
        SELECT invoice, count(*) FILTER (WHERE settles_at <= now()) AS charges,
          bool_or(NOT confirmed AND settles_at > now() OR background AND NOT confirmed) AS pending
        FROM fee_bank WHERE round = (SELECT round FROM fee_round WHERE id = 1) GROUP BY invoice
      )
      SELECT count(*) FILTER (WHERE charges > 1)::int AS "doubleCharged",
        (coalesce(sum(greatest(0, charges - 1)), 0) * $1::int)::float8 AS overcharged,
        count(*) FILTER (WHERE charges > 0)::int AS paid,
        count(*) FILTER (WHERE pending)::int AS pending
      FROM invoices
    `, [FEE]);
    return row;
  },
  beforeCheck: startRound,
  afterDeploy: startRound,
};

export default { id: 'fee-payment', seed, api, page, crowd, worker, roles: { bank } };
