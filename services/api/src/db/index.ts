/**
 * Neon Postgres client for Cloudflare Workers.
 * Uses @neondatabase/serverless HTTP driver (no TCP — Workers have no raw TCP).
 */

import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

export type Env = {
  DATABASE_URL: string;
};

export function createDb(env: Env) {
  const sql = neon(env.DATABASE_URL);
  return drizzle(sql, { schema, logger: false });
}

export type Db = ReturnType<typeof createDb>;

export * from './schema';
