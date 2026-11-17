import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Cli, UsageError, oneOf, option, out } from './cli.ts';
import { readOnlyQuery } from './database.ts';
import { evidenceRoot, readCurrentState, urls } from './state.ts';
import { SERVICES } from './vocabulary.ts';

const METHODS = ['GET', 'HEAD', 'OPTIONS'] as const;

function save(cli: Cli, runId: string, result: unknown): string | undefined {
  const feature = option(cli, 'feature');
  const name = option(cli, 'path');
  if (feature === undefined || name === undefined) {
    return undefined;
  }
  const dir = join(evidenceRoot(runId), feature);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, name), JSON.stringify(result, null, 2));
  return join(dir, name);
}

/** A plain request to the API or the front: status, headers and body, for what a page does not show. */
export async function http(cli: Cli): Promise<void> {
  const state = readCurrentState();
  const method = oneOf(cli.positional[1], METHODS, 'method');
  const path = cli.positional[2] ?? '/';
  if (!path.startsWith('/')) {
    throw new UsageError('give a path of the service, starting with /');
  }
  const service = oneOf(option(cli, 'service') ?? 'web', SERVICES, '--service');
  const response = await fetch(`${urls(state)[service]}${path}`, { method });
  const text = await response.text();
  const result = {
    status: response.status,
    headers: Object.fromEntries(response.headers),
    body:
      text.length > 4000
        ? `${text.slice(0, 4000)}… (${text.length} characters)`
        : text,
  };
  out({ ...result, saved: save(cli, state.runId, result) });
}

/** A read-only SQL statement on the run's database, to check stored data from a second view. */
export async function db(cli: Cli): Promise<void> {
  const state = readCurrentState();
  const sql = cli.positional[1];
  if (sql === undefined) {
    throw new UsageError('give the SQL: pnpm verify db "SELECT …"');
  }
  const rows = await readOnlyQuery(state.databaseUrl, sql);
  out({ rows, saved: save(cli, state.runId, { sql, rows }) });
}
