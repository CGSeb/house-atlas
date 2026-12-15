import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { answers } from './setup-worktree.ts';

export interface DatabaseAddress {
  host: string;
  port: number;
}

export function databaseAddress(databaseUrl: string): DatabaseAddress {
  const { hostname, port } = new URL(databaseUrl);
  return { host: hostname, port: Number(port || 5432) };
}

function readDatabaseUrl(root: string): string | undefined {
  const envFile = join(root, '.env');
  if (process.env['DATABASE_URL'] === undefined && existsSync(envFile)) {
    process.loadEnvFile(envFile);
  }
  return process.env['DATABASE_URL'];
}

if (import.meta.main) {
  const databaseUrl = readDatabaseUrl(join(import.meta.dirname, '..'));
  if (databaseUrl === undefined) {
    process.stderr.write(
      'Postgres: DATABASE_URL is not set and there is no .env\n',
    );
    process.exit(1);
  }
  const { host, port } = databaseAddress(databaseUrl);
  if (!(await answers(host, port))) {
    process.stderr.write(`Postgres does not answer at ${host}:${port}\n`);
    process.exit(1);
  }
  process.stdout.write(`Postgres answers at ${host}:${port}\n`);
}
