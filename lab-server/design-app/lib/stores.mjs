/** Database and cache connections, configured from the design the student deployed. */
import Redis from 'ioredis';
import pg from 'pg';

const env = process.env;

export function pool(host, max = Number(env.DB_POOL ?? 5)) {
  const p = new pg.Pool({
    host,
    user: 'postgres',
    database: 'postgres',
    max,
    // Long enough that an overloaded database shows up as slow pages, not instant errors.
    statement_timeout: Number(env.DB_STATEMENT_MS ?? 15000),
    connectionTimeoutMillis: Number(env.DB_WAIT_MS ?? 10000),
    idleTimeoutMillis: 30000,
  });
  p.on('error', () => {});
  return p;
}

export function redisClient(options = {}) {
  if (!env.REDIS_HOST) return null;
  const client = new Redis({
    host: env.REDIS_HOST,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: true,
    retryStrategy: () => 1000,
    ...options,
  });
  client.on('error', () => {});
  return client;
}

/** Everything a scenario's code needs, built once per process. */
export function createContext() {
  const db = pool(env.DB_HOST ?? 'db');
  const reader = env.REPLICA_HOST ? pool(env.REPLICA_HOST) : db;
  return {
    env,
    db,
    reader,
    redis: redisClient(),
    secret: env.SESSION_SECRET ?? 'practice-secret',
  };
}
