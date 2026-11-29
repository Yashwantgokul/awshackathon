/**
 * Tatkal Booking: a fictional railway's Tatkal counter at 10:00 AM.
 *
 * The real behaviour students can feel:
 * - Every booking asks the passenger's bank to take the fare, which takes a few hundred
 *   milliseconds (a separate "bank" container). That gap is where two passengers can be sold
 *   the same berth.
 * - "Check, then book" has no guard: under load the same berth is sold twice. The count comes
 *   from the real tickets table, not from a formula.
 * - "Lock it while paying" is correct, but holds a row lock and a database connection for the
 *   whole payment. If everyone reaches for the lowest free berth, they wait in a single line,
 *   and more servers only add more people to that line.
 * - "Unique rule per berth" claims the berth in one quick statement before payment. The
 *   database refuses a second claim, and nobody waits on anyone else's payment.
 */
import { randomInt } from 'node:crypto';
import http from 'node:http';

import { ClientGone, clientGone, HttpError, readJson, sendJson, sleep } from '../lib/web.mjs';

const COACHES = 4;
const BERTHS = 72;
const KIND_NAMES = { LB: 'Lower', MB: 'Middle', UB: 'Upper', SL: 'Side lower', SU: 'Side upper' };
export const TRAINS = [
  { no: '26101', name: 'Ponni Night Superfast', dep: '22:10', arr: '05:40', duration: '7h 30m', fare: 615, weight: 45 },
  { no: '26205', name: 'Malai Express', dep: '06:15', arr: '14:05', duration: '7h 50m', fare: 560, weight: 20 },
  { no: '26311', name: 'Uptime Nagar Intercity', dep: '13:30', arr: '20:55', duration: '7h 25m', fare: 575, weight: 20 },
  { no: '26417', name: 'Coastal Link Express', dep: '19:05', arr: '04:20', duration: '9h 15m', fare: 540, weight: 15 },
];
const TRAIN = new Map(TRAINS.map((t) => [t.no, t]));
const TOTAL = TRAINS.length * COACHES * BERTHS;
const FIRST = ['Aarthi', 'Abdul', 'Akash', 'Anitha', 'Arjun', 'Bala', 'Bhavya', 'Charan', 'Deepa', 'Dinesh', 'Divya', 'Fathima', 'Ganesh', 'Gokul', 'Harini', 'Hari', 'Indhu', 'Jaya', 'Karthik', 'Kavya', 'Lakshmi', 'Madhan', 'Meena', 'Mohammed', 'Nandhini', 'Naveen', 'Pooja', 'Prakash', 'Priya', 'Rahul', 'Ramya', 'Sanjay', 'Saranya', 'Shalini', 'Siva', 'Sneha', 'Surya', 'Swathi', 'Vignesh', 'Yamini', 'Yusuf'];

const pretty = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

async function seed(db) {
  await db.query(`
    CREATE TABLE trains (train_no text PRIMARY KEY, name text NOT NULL, fare int NOT NULL);
    CREATE TABLE days (day int PRIMARY KEY, travel_date date NOT NULL, opened_at timestamptz NOT NULL DEFAULT now());
    CREATE TABLE seats (
      day int NOT NULL, train_no text NOT NULL, coach text NOT NULL, berth int NOT NULL, kind text NOT NULL,
      status text NOT NULL DEFAULT 'free', pnr text,
      PRIMARY KEY (day, train_no, coach, berth));
    CREATE TABLE tickets (
      pnr text PRIMARY KEY, day int NOT NULL, train_no text NOT NULL, coach text NOT NULL, berth int NOT NULL, kind text NOT NULL,
      name text NOT NULL, age int NOT NULL, gender text NOT NULL, fare int NOT NULL, status text NOT NULL,
      txn text, served_by text, booked_at timestamptz NOT NULL DEFAULT now());`);
  for (const t of TRAINS) await db.query('INSERT INTO trains VALUES ($1, $2, $3)', [t.no, t.name, t.fare]);
}

/**
 * Opens Tatkal for the next travel day: a fresh set of free berths on every train.
 * `wipe` also clears older days, and `unique` (true/false) rebuilds the berth index with or
 * without the unique rule. Safe to call from the setup step and the crowd at the same time.
 */
export async function openDay(db, { wipe = false, unique } = {}) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(26101)');
    // Stops new tickets for a moment, so the unique rule can be added to a table with no duplicates.
    if (unique !== undefined) await client.query('LOCK TABLE tickets IN SHARE ROW EXCLUSIVE MODE');
    const { rows } = await client.query(
      `INSERT INTO days (day, travel_date)
       SELECT coalesce(max(day), 0) + 1, current_date + coalesce(max(day), 0) + 1 FROM days
       RETURNING day, travel_date::text AS date`,
    );
    const day = rows[0];
    await client.query(
      `INSERT INTO seats (day, train_no, coach, berth, kind)
       SELECT $1, t.train_no, 'S' || c, b, (ARRAY['LB','MB','UB','LB','MB','UB','SL','SU'])[1 + (b - 1) % 8]
       FROM trains t, generate_series(1, ${COACHES}) c, generate_series(1, ${BERTHS}) b`,
      [day.day],
    );
    // Keep yesterday, so a passenger can still look up a ticket they just booked.
    const keep = wipe ? day.day : day.day - 1;
    await client.query('DELETE FROM tickets WHERE day < $1', [keep]);
    // While the tickets table is locked, a booking holding a berth's row lock may be waiting on
    // us to save its ticket. Waiting on that row here would deadlock, so old berths are left for
    // the next day to clear.
    if (unique === undefined) await client.query('DELETE FROM seats WHERE day < $1', [keep]);
    await client.query('DELETE FROM days WHERE day < $1', [keep]);
    if (unique !== undefined) {
      await client.query('DROP INDEX IF EXISTS tickets_berth');
      await client.query(`CREATE ${unique ? 'UNIQUE ' : ''}INDEX tickets_berth ON tickets (day, train_no, coach, berth)`);
    }
    await client.query('COMMIT');
    await client.query('ANALYZE seats').catch(() => {});
    return day;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function migrate(db, env, { previous, log }) {
  const { rows } = await db.query('SELECT count(*)::int AS n FROM days');
  if (rows[0].n === 0) {
    const day = await openDay(db, { wipe: true, unique: env.BOOKING === 'unique' });
    log(`Opened ${TOTAL.toLocaleString('en-IN')} Tatkal berths for ${pretty(day.date)}`);
    return;
  }
  if (previous.BOOKING === env.BOOKING) return;
  if (env.BOOKING === 'unique') {
    log('Adding a unique rule to the tickets table: one ticket per berth');
    // Berths already sold twice would break the rule, so booking restarts on a clean day.
    await openDay(db, { wipe: true, unique: true });
  } else if (previous.BOOKING === 'unique') {
    log('Removing the unique rule from the tickets table');
    await db.query('DROP INDEX IF EXISTS tickets_berth; CREATE INDEX tickets_berth ON tickets (day, train_no, coach, berth)');
  }
}

// ---- The bank: a separate service that takes the fare. It answers in a few hundred milliseconds.
const bankAgent = new http.Agent({ keepAlive: true, maxSockets: 256 });

function pay(amount, reference) {
  return new Promise((resolve, reject) => {
    const body = Buffer.from(JSON.stringify({ amount, reference }));
    const req = http.request(
      { host: process.env.BANK_HOST ?? 'bank', port: 3000, method: 'POST', path: '/pay', agent: bankAgent, headers: { 'content-type': 'application/json', 'content-length': body.length } },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          if (res.statusCode !== 200) return reject(new HttpError(502, 'The bank did not accept the payment. Please try again.'));
          try {
            resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')).txn);
          } catch {
            resolve(null);
          }
        });
      },
    );
    req.setTimeout(10000, () => req.destroy(new HttpError(504, 'The bank is not answering. Please try again.')));
    req.on('error', (e) => reject(e instanceof HttpError ? e : new HttpError(502, 'Could not reach the bank. Please try again.')));
    req.end(body);
  });
}

function api(ctx) {
  const { env, db } = ctx;
  const mode = ['check', 'lock', 'unique'].includes(env.BOOKING) ? env.BOOKING : 'check';
  const spread = env.SEATS === 'spread';
  const order = spread ? 'random()' : 'coach, berth';
  const servedBy = env.HOSTNAME_LABEL ?? null;
  const FREE_BERTH = `SELECT coach, berth, kind FROM seats WHERE day = $1 AND train_no = $2 AND status = 'free' ORDER BY ${order} LIMIT 1`;
  // Saves the ticket and marks the berth in one statement.
  const SAVE = `WITH ticket AS (
      INSERT INTO tickets (pnr, day, train_no, coach, berth, kind, name, age, gender, fare, status, txn, served_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING 1)
    UPDATE seats SET status = $14, pnr = $1 WHERE day = $2 AND train_no = $3 AND coach = $4 AND berth = $5`;

  let today = { at: 0, value: null };
  async function currentDay() {
    if (today.value && Date.now() - today.at < 1000) return today.value;
    const { rows } = await db.query('SELECT day, travel_date::text AS date FROM days ORDER BY day DESC LIMIT 1');
    if (!rows[0]) throw new HttpError(503, 'Tatkal booking has not opened yet.');
    today = { at: Date.now(), value: rows[0] };
    return rows[0];
  }

  const saveArgs = (b, seat, status, txn, seatStatus) => [b.pnr, b.day, b.train.no, seat.coach, seat.berth, seat.kind, b.name, b.age, b.gender, b.train.fare, status, txn, servedBy, seatStatus];

  const strategies = {
    // Look, pay, save. Nothing stops two people saving the same berth.
    async check(b) {
      const seat = (await db.query(FREE_BERTH, [b.day, b.train.no])).rows[0];
      if (!seat) return null;
      if (clientGone(b.req)) throw new ClientGone();
      const txn = await pay(b.train.fare, b.pnr);
      await db.query(SAVE, saveArgs(b, seat, 'CNF', txn, 'booked'));
      return { ...seat, txn };
    },

    // Lock the berth's row, pay, save, then let go. Correct, but the lock (and a database
    // connection) is held for the whole payment.
    async lock(b) {
      const client = await db.connect();
      try {
        if (clientGone(b.req)) throw new ClientGone();
        await client.query('BEGIN');
        await client.query("SET LOCAL lock_timeout = '8s'");
        const seat = (await client.query(`${FREE_BERTH} FOR UPDATE${spread ? ' SKIP LOCKED' : ''}`, [b.day, b.train.no])).rows[0];
        if (!seat) {
          await client.query('ROLLBACK');
          return null;
        }
        const txn = await pay(b.train.fare, b.pnr);
        await client.query(SAVE, saveArgs(b, seat, 'CNF', txn, 'booked'));
        await client.query('COMMIT');
        return { ...seat, txn };
      } catch (error) {
        await client.query('ROLLBACK').catch(() => {});
        if (error.code === '55P03') throw new HttpError(503, 'Too many people are booking this train right now. Please try again.');
        throw error;
      } finally {
        client.release();
      }
    },

    // Claim the berth with one insert that the unique rule guards, then pay. If someone else
    // claimed it first, the database says no and we try another berth.
    async unique(b) {
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const seat = (await db.query(FREE_BERTH, [b.day, b.train.no])).rows[0];
        if (!seat) return null;
        try {
          await db.query(SAVE, saveArgs(b, seat, 'HELD', null, 'held'));
        } catch (error) {
          if (error.code === '23505' && String(error.constraint ?? '').includes('berth')) continue;
          throw error;
        }
        let txn;
        try {
          txn = await pay(b.train.fare, b.pnr);
        } catch (error) {
          await db
            .query(
              `WITH gone AS (DELETE FROM tickets WHERE pnr = $1)
               UPDATE seats SET status = 'free', pnr = NULL WHERE day = $2 AND train_no = $3 AND coach = $4 AND berth = $5 AND pnr = $1`,
              [b.pnr, b.day, b.train.no, seat.coach, seat.berth],
            )
            .catch(() => {});
          throw error;
        }
        await db.query(
          `WITH ok AS (UPDATE tickets SET status = 'CNF', txn = $2 WHERE pnr = $1)
           UPDATE seats SET status = 'booked' WHERE day = $3 AND train_no = $4 AND coach = $5 AND berth = $6`,
          [b.pnr, txn, b.day, b.train.no, seat.coach, seat.berth],
        );
        return { ...seat, txn };
      }
      throw new HttpError(503, 'Too many people are booking the same berths. Please try again.');
    },
  };

  return async (req, res, url) => {
    if (req.method === 'GET' && url.pathname === '/api/trains') {
      const day = await currentDay();
      const { rows } = await db.query(
        `SELECT train_no, count(*) FILTER (WHERE status = 'free')::int AS left, count(*)::int AS total
         FROM seats WHERE day = $1 GROUP BY train_no`,
        [day.day],
      );
      const left = new Map(rows.map((r) => [r.train_no, r]));
      return sendJson(res, 200, {
        date: day.date,
        trains: TRAINS.map(({ weight: _w, ...t }) => ({ ...t, left: left.get(t.no)?.left ?? 0, total: left.get(t.no)?.total ?? 0 })),
      });
    }

    if (req.method === 'POST' && url.pathname === '/api/book') {
      const body = await readJson(req, 4096);
      const train = TRAIN.get(String(body.train ?? ''));
      if (!train) return sendJson(res, 400, { error: 'Choose a train.' });
      const name = String(body.name ?? '').trim().split(/\s+/).join(' ');
      if (!/^[A-Za-z][A-Za-z .']{1,39}$/.test(name)) return sendJson(res, 400, { error: 'Enter the passenger name as on their ID, in letters.' });
      const age = Number(body.age);
      if (!Number.isInteger(age) || age < 5 || age > 110) return sendJson(res, 400, { error: 'Enter an age between 5 and 110.' });
      const gender = ['F', 'M'].includes(body.gender) ? body.gender : null;
      if (!gender) return sendJson(res, 400, { error: 'Choose a gender.' });
      if (clientGone(req)) throw new ClientGone();
      const day = await currentDay();
      const booking = { req, day: day.day, train, name, age, gender, pnr: String(randomInt(4_100_000_000, 4_999_999_999)) };
      const seat = await strategies[mode](booking);
      if (!seat) return sendJson(res, 409, { error: `No berths left on ${train.no} ${train.name}. Try another train.`, soldOut: true });
      return sendJson(res, 200, {
        pnr: booking.pnr,
        train: train.no,
        trainName: train.name,
        dep: train.dep,
        arr: train.arr,
        date: day.date,
        coach: seat.coach,
        berth: seat.berth,
        kind: KIND_NAMES[seat.kind] ?? seat.kind,
        status: 'CNF',
        fare: train.fare,
        txn: seat.txn,
        name,
        age,
        gender,
        servedBy,
      });
    }

    if (req.method === 'GET' && url.pathname === '/api/pnr') {
      const pnr = String(url.searchParams.get('pnr') ?? '');
      if (!/^\d{10}$/.test(pnr)) return sendJson(res, 400, { error: 'Enter a 10-digit PNR.' });
      const { rows } = await db.query('SELECT t.*, d.travel_date::text AS date FROM tickets t JOIN days d USING (day) WHERE t.pnr = $1', [pnr]);
      const t = rows[0];
      if (!t) return sendJson(res, 404, { error: 'PNR not found.' });
      const others = await db.query(
        `SELECT pnr, name FROM tickets
         WHERE day = $1 AND train_no = $2 AND coach = $3 AND berth = $4 AND status = 'CNF' AND pnr <> $5 LIMIT 3`,
        [t.day, t.train_no, t.coach, t.berth, pnr],
      );
      return sendJson(res, 200, {
        pnr,
        status: t.status,
        train: t.train_no,
        date: t.date,
        coach: t.coach,
        berth: t.berth,
        sharedWith: others.rows.map((o) => ({ name: o.name.split(' ')[0], pnr: `${o.pnr.slice(0, 2)}••••••${o.pnr.slice(-2)}` })),
      });
    }

    if (req.method === 'GET' && url.pathname === '/api/chart') {
      const train = TRAIN.get(String(url.searchParams.get('train') ?? ''));
      if (!train) return sendJson(res, 400, { error: 'Choose a train.' });
      const day = await currentDay();
      const { rows } = await db.query(
        `SELECT s.coach, s.berth, s.status, coalesce(t.n, 0)::int AS sold
         FROM seats s
         LEFT JOIN (SELECT coach, berth, count(*) AS n FROM tickets WHERE day = $1 AND train_no = $2 AND status = 'CNF' GROUP BY coach, berth) t
           USING (coach, berth)
         WHERE s.day = $1 AND s.train_no = $2
         ORDER BY s.coach, s.berth`,
        [day.day, train.no],
      );
      const coaches = new Map();
      for (const r of rows) {
        const code = r.sold >= 2 ? 'x' : r.sold === 1 || r.status === 'booked' ? 'b' : r.status === 'held' ? 'h' : 'f';
        coaches.set(r.coach, (coaches.get(r.coach) ?? '') + code);
      }
      return sendJson(res, 200, { train: train.no, date: day.date, coaches: [...coaches].map(([coach, berths]) => ({ coach, berths })) });
    }
    return false;
  };
}

// ---- The crowd: passengers who look at availability, pick a train and book one berth.
function weighted(list) {
  const total = list.reduce((n, t) => n + (TRAIN.get(t.no)?.weight ?? 1), 0);
  let r = Math.random() * total;
  for (const t of list) {
    r -= TRAIN.get(t.no)?.weight ?? 1;
    if (r <= 0) return t;
  }
  return list[list.length - 1];
}

let soldOutSince = 0;

const crowd = {
  patienceMs: 8000,
  goodMs: 5000,
  async journey(visit) {
    await visit.step('GET', '/');
    const list = await visit.step('GET', '/api/trains');
    const trains = list.json?.trains;
    if (list.status !== 200 || !Array.isArray(trains)) return 'failed';
    const open = trains.filter((t) => t.left > 0);
    // Everything is sold out: a quick, clear answer is the best a passenger can get.
    if (!open.length) return undefined;
    const wanted = weighted(trains);
    const choice = open.find((t) => t.no === wanted.no) ?? weighted(open);
    const passenger = {
      train: choice.no,
      name: `${FIRST[Math.floor(Math.random() * FIRST.length)]} ${'ABKMPRSV'[Math.floor(Math.random() * 8)]}`,
      age: 18 + Math.floor(Math.random() * 50),
      gender: Math.random() < 0.5 ? 'F' : 'M',
    };
    const booking = await visit.step('POST', '/api/book', { body: passenger });
    // A ticket, or "sold out" for this train: both are clear answers.
    if (booking.status === 200 || booking.status === 409) return undefined;
    return 'failed';
  },

  /** Counts from the real tables, for the current travel day. */
  async truth(db) {
    const { rows } = await db.query(`
      WITH d AS (SELECT max(day) AS day FROM days)
      SELECT
        (SELECT count(*) FROM (
           SELECT 1 FROM tickets t WHERE t.day = (SELECT day FROM d) AND t.status = 'CNF'
           GROUP BY t.train_no, t.coach, t.berth HAVING count(*) > 1) twice)::int AS double_sold,
        (SELECT count(*) FROM tickets t WHERE t.day = (SELECT day FROM d) AND t.status = 'CNF')::int AS confirmed,
        (SELECT count(*) FROM seats s WHERE s.day = (SELECT day FROM d) AND s.status = 'free')::int AS seats_left`);
    const r = rows[0];
    return { doubleSold: r.double_sold, confirmed: r.confirmed, seatsLeft: r.seats_left };
  },

  /** Once every berth has been gone for a few seconds, Tatkal opens for the next day's trains. */
  background({ state, db, say }) {
    setInterval(() => {
      const left = state.truth?.seatsLeft;
      if (left == null || left > 0 || state.check.status === 'running' || state.level === 'off') {
        soldOutSince = 0;
        return;
      }
      soldOutSince ||= Date.now();
      if (Date.now() - soldOutSince < 8000) return;
      soldOutSince = Date.now() + 60_000;
      void openDay(db)
        .then((day) => {
          state.truth = { ...state.truth, seatsLeft: TOTAL, doubleSold: 0, confirmed: 0 };
          say('info', `Every berth is gone. Tatkal for ${pretty(day.date)} opens now, with ${TOTAL.toLocaleString('en-IN')} fresh berths.`);
        })
        .catch(() => {})
        .finally(() => {
          soldOutSince = 0;
        });
    }, 2000).unref();
  },

  /** After a deploy, once the old servers have stopped, counting starts again on a fresh travel day. */
  async afterDeploy(db, state, { say }) {
    const day = await openDay(db);
    state.truth = { ...state.truth, seatsLeft: TOTAL, doubleSold: 0, confirmed: 0 };
    say('info', `Fresh travel day (${pretty(day.date)}): only your new design is selling berths now, so the counts start from zero.`);
  },

  /** The check starts on a fresh travel day, so it measures only the design being tested. */
  async beforeCheck(db, state, { say }) {
    const day = await openDay(db);
    state.truth = { ...state.truth, seatsLeft: TOTAL, doubleSold: 0, confirmed: 0 };
    say('info', `Fresh day for the check: ${TOTAL.toLocaleString('en-IN')} berths for ${pretty(day.date)} open at 10:00:00 AM.`);
  },
};

// ---- The bank's payment gateway, run as its own small service.
const roles = {
  async bank({ serve }) {
    let count = 0;
    serve(async (req, res, url) => {
      if (req.method === 'GET' && url.pathname === '/health') return sendJson(res, 200, { ok: true });
      if (req.method === 'POST' && url.pathname === '/pay') {
        const body = await readJson(req, 4096);
        // Most payments take a few hundred milliseconds; now and then one is slow.
        await sleep(Math.random() < 0.03 ? 1200 + Math.random() * 800 : 250 + Math.random() * 200);
        count += 1;
        return sendJson(res, 200, { ok: true, amount: body.amount, txn: `UB${Date.now().toString(36).toUpperCase()}${count}` });
      }
      return false;
    });
  },
};

const page = /* html */ `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Uptime Railway · Tatkal booking</title>
<style>
  :root { --ink:#13232a; --muted:#5d6b72; --line:#e1e7ea; --brand:#0e5e57; --sun:#f0a202; --ok:#1d7a46; --bad:#c62828; --held:#f3b73b; --free:#dcebe5; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; color:var(--ink); background:#f2f5f6; }
  header { background:var(--brand); color:#fff; padding:12px 16px; display:flex; gap:12px; align-items:center; }
  header b { display:block; font-size:17px; letter-spacing:.2px; }
  header small { opacity:.85; font-size:12px; }
  .strip { background:#fff4d6; border-bottom:1px solid #f1dfa6; padding:8px 16px; font-size:13px; }
  main { max-width:560px; margin:0 auto; padding:14px; }
  .card { background:#fff; border:1px solid var(--line); border-radius:14px; padding:14px; margin-bottom:12px; }
  .route { display:flex; align-items:center; justify-content:space-between; }
  .route .code { font-size:22px; font-weight:800; letter-spacing:.5px; }
  .route small { display:block; color:var(--muted); font-size:12px; }
  .meta { color:var(--muted); font-size:13px; margin-top:8px; }
  h2 { font-size:15px; margin:0 0 10px; }
  .train { display:block; width:100%; text-align:left; background:#fff; border:1.5px solid var(--line); border-radius:12px; padding:11px 12px; margin:0 0 8px; font:inherit; color:inherit; cursor:pointer; }
  .train.on { border-color:var(--brand); box-shadow:0 0 0 3px rgba(14,94,87,.12); }
  .train .top { display:flex; justify-content:space-between; gap:8px; font-weight:700; font-size:14px; }
  .train .times { color:var(--muted); font-size:12.5px; margin-top:4px; }
  .avail { display:inline-block; margin-top:8px; font-size:12px; font-weight:800; padding:3px 8px; border-radius:6px; letter-spacing:.3px; }
  .avail.ok { background:#e5f5ec; color:var(--ok); }
  .avail.low { background:#fff1d0; color:#8a5a00; }
  .avail.bad { background:#fdecea; color:var(--bad); }
  label { display:block; font-size:13px; font-weight:600; margin:10px 0 6px; }
  input, select { width:100%; font-size:16px; padding:10px 12px; border:1px solid #cdd6da; border-radius:10px; background:#fff; color:var(--ink); }
  .row { display:flex; gap:10px; }
  .row > div { flex:1; }
  .go { width:100%; margin-top:14px; font-size:16px; font-weight:800; padding:12px; border:0; border-radius:10px; background:var(--sun); color:#2b1d00; cursor:pointer; }
  .go:disabled { opacity:.6; }
  .link { background:none; border:0; color:var(--brand); padding:8px 0 0; font-weight:700; font-size:14px; cursor:pointer; }
  .status { margin-top:12px; font-size:14px; padding:10px 12px; border-radius:10px; display:none; }
  .status.wait { display:block; background:#eaf3f1; }
  .status.info { display:block; background:#fff4d6; }
  .status.bad { display:block; background:#fdecea; color:var(--bad); }
  .chip { display:inline-block; font-size:12px; font-weight:700; padding:4px 8px; border-radius:20px; background:#e5f5ec; color:var(--ok); }
  .chip.meh { background:#fff4d6; color:#8a5a00; }
  .chip.slow { background:#fdecea; color:var(--bad); }
  .ticket { border:2px dashed var(--brand); }
  .pnr { font-size:13px; color:var(--muted); margin-top:10px; }
  .pnr b { font-size:20px; color:var(--ink); letter-spacing:1px; }
  .berth { font-size:20px; font-weight:800; margin:6px 0; }
  .cnf { background:var(--ok); color:#fff; font-size:12px; padding:3px 7px; border-radius:6px; vertical-align:middle; margin-right:8px; }
  .small { font-size:13px; color:var(--muted); margin:4px 0; }
  .clash { margin-top:10px; padding:10px 12px; border-radius:10px; background:#fdecea; color:var(--bad); font-size:13.5px; font-weight:600; }
  .legend { display:flex; flex-wrap:wrap; gap:10px; font-size:12px; color:var(--muted); margin-bottom:8px; }
  .legend i { display:inline-block; width:10px; height:10px; border-radius:2px; margin-right:4px; vertical-align:-1px; }
  .coach { margin-bottom:8px; }
  .coach small { font-size:11px; font-weight:700; color:var(--muted); }
  .grid { display:grid; grid-template-columns:repeat(18, 1fr); gap:2px; margin-top:3px; }
  .grid span { aspect-ratio:1; border-radius:2px; background:var(--free); }
  .grid .h { background:var(--held); }
  .grid .b { background:var(--brand); }
  .grid .x { background:var(--bad); }
  .grid .me { outline:2px solid var(--sun); outline-offset:1px; }
  footer { text-align:center; font-size:11.5px; color:var(--muted); padding:6px 16px 24px; }
</style>
</head>
<body>
<header>
  <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#fff" opacity=".15"/><rect x="11" y="8" width="18" height="20" rx="4" fill="#fff"/><rect x="14" y="11" width="12" height="7" rx="1.5" fill="#0e5e57"/><circle cx="15.5" cy="23" r="1.6" fill="#0e5e57"/><circle cx="24.5" cy="23" r="1.6" fill="#0e5e57"/><path d="M14 28l-3 5h3.2l2-3h7.6l2 3H29l-3-5z" fill="#fff"/></svg>
  <div><b>Uptime Railway</b><small>Tatkal booking · Sleeper (SL)</small></div>
</header>
<div class="strip" id="strip">Tatkal booking for tomorrow's trains opens at 10:00 AM.</div>
<main>
  <section class="card">
    <div class="route">
      <div><div class="code">UPN</div><small>Uptime Nagar</small></div>
      <div style="color:var(--muted);font-size:20px">&rarr;</div>
      <div style="text-align:right"><div class="code">MLJ</div><small>Malai Junction</small></div>
    </div>
    <div class="meta" id="meta">Sleeper (SL) · Tatkal quota · 1 passenger</div>
  </section>
  <section class="card">
    <h2>Trains</h2>
    <div id="trains"><p class="small">Loading availability…</p></div>
  </section>
  <section class="card" id="bookCard" hidden>
    <h2 id="bookTitle">Passenger</h2>
    <form id="form">
      <label for="name">Name (as on ID)</label>
      <input id="name" autocomplete="off" maxlength="40" placeholder="Full name">
      <div class="row">
        <div><label for="age">Age</label><input id="age" inputmode="numeric" maxlength="3" placeholder="Age"></div>
        <div><label for="gender">Gender</label><select id="gender"><option value="F">Female</option><option value="M">Male</option></select></div>
      </div>
      <button type="submit" class="go" id="go">Book now</button>
      <button type="button" class="link" id="sample">Fill in a sample passenger</button>
    </form>
    <div class="status" id="status"></div>
  </section>
  <section class="card ticket" id="ticket" hidden></section>
  <section class="card" id="chartCard" hidden>
    <h2 id="chartTitle">Coach chart</h2>
    <div class="legend"><span><i style="background:var(--free)"></i>Free</span><span><i style="background:var(--held)"></i>Paying now</span><span><i style="background:var(--brand)"></i>Booked</span><span><i style="background:var(--bad)"></i>Sold twice</span></div>
    <div id="chart"></div>
  </section>
</main>
<footer>Practice system for the Uptime System Design Lab. Uptime Railway, its trains and all data are fictional.</footer>
<script>
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const NAMES = ${JSON.stringify(FIRST)};
  let trains = [];
  let selected = null;
  let mine = null;
  let timer = null;
  let pnrTimer = null;
  const pretty = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  const status = (kind, text) => { const s = $('status'); s.className = 'status ' + (kind || ''); s.textContent = text || ''; };

  async function call(method, path, body) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 30000);
    try {
      const res = await fetch(path, { method, signal: ctrl.signal, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
      const data = await res.json().catch(() => ({}));
      return { status: res.status, data };
    } finally { clearTimeout(t); }
  }

  function avail(t) {
    if (t.left <= 0) return '<span class="avail bad">SOLD OUT</span>';
    return '<span class="avail ' + (t.left <= 20 ? 'low' : 'ok') + '">AVAILABLE ' + String(t.left).padStart(4, '0') + '</span>';
  }

  function renderTrains() {
    $('trains').innerHTML = trains.map((t) =>
      '<button type="button" class="train' + (selected === t.no ? ' on' : '') + '" data-no="' + t.no + '">' +
      '<div class="top"><span>' + t.no + ' · ' + esc(t.name) + '</span><span>₹' + t.fare + '</span></div>' +
      '<div class="times">' + t.dep + ' UPN · ' + t.duration + ' · ' + t.arr + ' MLJ</div>' + avail(t) + '</button>').join('');
  }

  async function loadTrains() {
    if (document.hidden) return;
    try {
      const r = await call('GET', 'api/trains');
      if (r.status !== 200) {
        if (!trains.length) $('trains').innerHTML = '<p class="small">The server is busy. Trying again…</p>';
        return;
      }
      trains = r.data.trains;
      $('strip').textContent = 'Tatkal for ' + pretty(r.data.date) + ' opened at 10:00 AM. Availability updates live.';
      $('meta').textContent = pretty(r.data.date) + ' · Sleeper (SL) · Tatkal quota · 1 passenger';
      renderTrains();
    } catch (e) { /* busy: keep the last list */ }
  }

  async function loadChart() {
    if (!selected || document.hidden) return;
    try {
      const r = await call('GET', 'api/chart?train=' + selected);
      if (r.status !== 200 || r.data.train !== selected) return;
      const mark = mine && mine.train === selected && mine.date === r.data.date ? mine.coach + '-' + mine.berth : '';
      $('chart').innerHTML = r.data.coaches.map((c) =>
        '<div class="coach"><small>' + c.coach + '</small><div class="grid">' +
        c.berths.split('').map((s, i) => '<span class="' + (s === 'f' ? '' : s) + (mark === c.coach + '-' + (i + 1) ? ' me' : '') + '" title="' + c.coach + ' berth ' + (i + 1) + '"></span>').join('') +
        '</div></div>').join('');
    } catch (e) { /* try again on the next tick */ }
  }

  $('trains').addEventListener('click', (e) => {
    const el = e.target.closest('.train');
    if (!el) return;
    selected = el.dataset.no;
    const t = trains.find((x) => x.no === selected);
    renderTrains();
    $('bookCard').hidden = false;
    $('bookTitle').textContent = 'Passenger · ' + t.no + ' ' + t.name;
    $('go').textContent = 'Book now · ₹' + t.fare;
    $('chartCard').hidden = false;
    $('chartTitle').textContent = 'Coach chart · ' + t.no + ' ' + t.name;
    loadChart();
  });

  $('sample').onclick = () => {
    $('name').value = NAMES[Math.floor(Math.random() * NAMES.length)] + ' ' + 'ABKMPRSV'[Math.floor(Math.random() * 8)];
    $('age').value = String(19 + Math.floor(Math.random() * 45));
    $('gender').value = Math.random() < 0.5 ? 'F' : 'M';
  };

  function watchPnr(pnr) {
    clearInterval(pnrTimer);
    let n = 0;
    const look = async () => {
      n += 1;
      if (n > 15) clearInterval(pnrTimer);
      try {
        const r = await call('GET', 'api/pnr?pnr=' + pnr);
        if (r.status === 404) { clearInterval(pnrTimer); return; }
        const others = r.status === 200 ? r.data.sharedWith : null;
        if (others && others.length && mine && mine.pnr === pnr) {
          const c = $('clash');
          c.hidden = false;
          c.textContent = '⚠ Berth ' + mine.coach + '/' + mine.berth + ' was also sold to ' +
            others.map((o) => o.name + ' (PNR ' + o.pnr + ')').join(', ') + '. ' + (others.length + 1) + ' confirmed tickets, one berth.';
          clearInterval(pnrTimer);
        }
      } catch (e) { /* try again */ }
    };
    look();
    pnrTimer = setInterval(look, 2000);
  }

  function showTicket(d, secs) {
    mine = d;
    const el = $('ticket');
    el.innerHTML = '<span class="chip' + (secs > 5 ? ' slow' : secs > 2 ? ' meh' : '') + '">Booked in ' + secs.toFixed(2) + ' s</span>' +
      '<div class="pnr">PNR <b>' + d.pnr + '</b></div>' +
      '<div class="berth"><span class="cnf">CNF</span>' + d.coach + ' / ' + d.berth + ' · ' + esc(d.kind) + '</div>' +
      '<p class="small"><b>' + esc(d.name) + '</b> · ' + d.age + ' · ' + d.gender + '</p>' +
      '<p class="small">' + d.train + ' ' + esc(d.trainName) + ' · ' + pretty(d.date) + ' · UPN ' + d.dep + ' → MLJ ' + d.arr + '</p>' +
      '<p class="small">Paid ₹' + d.fare + ' · Bank ref ' + esc(d.txn || '-') + (d.servedBy ? ' · Served by ' + esc(d.servedBy) : '') + '</p>' +
      '<div class="clash" id="clash" hidden></div>';
    el.hidden = false;
    watchPnr(d.pnr);
  }

  $('form').onsubmit = async (e) => {
    e.preventDefault();
    if (!selected) return;
    const started = performance.now();
    $('go').disabled = true;
    $('ticket').hidden = true;
    clearInterval(timer);
    timer = setInterval(() => status('wait', 'Booking… taking the fare from your bank… ' + ((performance.now() - started) / 1000).toFixed(1) + ' s'), 100);
    try {
      const r = await call('POST', 'api/book', { train: selected, name: $('name').value, age: Number($('age').value), gender: $('gender').value });
      clearInterval(timer);
      if (r.status === 200) { status('', ''); showTicket(r.data, (performance.now() - started) / 1000); }
      else if (r.status === 409) status('info', r.data.error || 'No berths left on this train.');
      else status('bad', r.data.error || ('The server is busy (' + r.status + '). Please try again.'));
      loadTrains();
      loadChart();
    } catch (err) {
      clearInterval(timer);
      status('bad', err.name === 'AbortError' ? 'The server did not answer in 30 seconds. Please try again.' : 'Could not reach the server. Please try again.');
    } finally {
      $('go').disabled = false;
    }
  };

  loadTrains();
  setInterval(loadTrains, 2500);
  setInterval(loadChart, 2500);
})();
</script>
</body>
</html>`;

export default {
  id: 'tatkal',
  /** Design settings the setup step remembers, so it knows what changed. */
  settings: ['BOOKING', 'SEATS'],
  seed,
  migrate,
  api,
  page,
  crowd,
  roles,
};
