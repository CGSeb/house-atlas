import { existsSync } from 'node:fs';
import { join } from 'node:path';
import pg from 'pg';
import { UsageError } from './cli.ts';
import { ROOT } from './state.ts';

/** The compose database server, from DATABASE_URL or the root `.env`. */
function serverUrl(): URL {
  const envFile = join(ROOT, '.env');
  if (process.env['DATABASE_URL'] === undefined && existsSync(envFile)) {
    process.loadEnvFile(envFile);
  }
  const url = process.env['DATABASE_URL'];
  if (url === undefined) {
    throw new UsageError('DATABASE_URL is not set and the root .env has none');
  }
  return new URL(url);
}

export function databaseUrl(name: string): string {
  const url = serverUrl();
  url.pathname = `/${name}`;
  return url.toString();
}

async function withClient<T>(
  url: string,
  run: (client: pg.Client) => Promise<T>,
): Promise<T> {
  const client = new pg.Client({
    connectionString: url,
    connectionTimeoutMillis: 3000,
  });
  try {
    await client.connect();
  } catch (error) {
    throw new UsageError(
      `Postgres does not answer at ${new URL(url).host}: run \`pnpm db:up\` (Docker must be running, never start Docker Desktop yourself). ${String(error)}`,
    );
  }
  try {
    return await run(client);
  } finally {
    await client.end();
  }
}

export async function createDatabase(name: string): Promise<void> {
  await withClient(serverUrl().toString(), (client) =>
    client.query(`CREATE DATABASE "${name}"`),
  );
}

export async function dropDatabase(name: string): Promise<void> {
  await withClient(serverUrl().toString(), (client) =>
    client.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`),
  );
}

/** Runs one statement in a read-only transaction: the database cannot be changed through it. */
export async function readOnlyQuery(
  url: string,
  sql: string,
): Promise<unknown[]> {
  return withClient(url, async (client) => {
    await client.query('BEGIN READ ONLY');
    try {
      const result = await client.query<Record<string, unknown>>(sql);
      return result.rows;
    } finally {
      await client.query('ROLLBACK');
    }
  });
}

export async function pingDatabase(): Promise<void> {
  await withClient(serverUrl().toString(), (client) =>
    client.query('SELECT 1'),
  );
}
