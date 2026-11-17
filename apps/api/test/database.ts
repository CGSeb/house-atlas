import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';
import { loadRootEnvFile, validateEnv } from '../src/config/env.js';

const MIGRATIONS_FOLDER = join(import.meta.dirname, '..', 'drizzle');

export interface TestDatabase {
  url: string;
  drop: () => Promise<void>;
}

async function withClient(
  url: URL,
  run: (client: pg.Client) => Promise<unknown>,
): Promise<void> {
  const client = new pg.Client({ connectionString: url.toString() });
  try {
    await client.connect();
  } catch (error) {
    throw new Error(
      `Cannot reach Postgres at ${url.host}. Start it with \`pnpm db:up\` (Docker must be running).`,
      { cause: error },
    );
  }
  try {
    await run(client);
  } finally {
    await client.end();
  }
}

const TEST_DATABASE_PREFIX = 'house_atlas_test_';
const STALE_AFTER_MS = 60 * 60 * 1000;

function isStale(name: string, now: number): boolean {
  const createdAt = Number(
    name.slice(TEST_DATABASE_PREFIX.length).split('_')[0],
  );
  return !Number.isFinite(createdAt) || now - createdAt > STALE_AFTER_MS;
}

/** Drops test databases left by interrupted runs. Recent ones may belong to a run in another worktree, so they stay. */
async function dropStaleTestDatabases(client: pg.Client): Promise<void> {
  const { rows } = await client.query<{ datname: string }>(
    'SELECT datname FROM pg_database WHERE starts_with(datname, $1)',
    [TEST_DATABASE_PREFIX],
  );
  const now = Date.now();
  for (const { datname } of rows.filter((row) => isStale(row.datname, now))) {
    await client.query(`DROP DATABASE IF EXISTS "${datname}" WITH (FORCE)`);
  }
}

/** Creates an empty database next to the one in DATABASE_URL, applies every migration, and returns its URL. */
export async function createTestDatabase(): Promise<TestDatabase> {
  loadRootEnvFile();
  const server = new URL(validateEnv(process.env).DATABASE_URL);
  const name = `${TEST_DATABASE_PREFIX}${Date.now()}_${randomBytes(4).toString('hex')}`;
  await withClient(server, async (client) => {
    await dropStaleTestDatabases(client);
    await client.query(`CREATE DATABASE "${name}"`);
  });

  const url = new URL(server);
  url.pathname = `/${name}`;
  const db = drizzle(url.toString());
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  await db.$client.end();

  return {
    url: url.toString(),
    drop: () =>
      withClient(server, (client) =>
        client.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`),
      ),
  };
}
