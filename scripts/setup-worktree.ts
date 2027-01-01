import { spawnSync } from 'node:child_process';
import { existsSync, symlinkSync } from 'node:fs';
import { connect } from 'node:net';
import { dirname, join } from 'node:path';

const POSTGRES_TIMEOUT_MS = 3000;

export type EnvAction = 'keep' | 'link' | 'missing';

export interface EnvState {
  hasEnvFile: boolean;
  hasDatabaseUrl: boolean;
  isLinkedWorktree: boolean;
  mainHasEnvFile: boolean;
}

/** A linked worktree has no `.env` (it is git-ignored): it shares the main checkout's. */
export function planEnv(state: EnvState): EnvAction {
  if (state.hasEnvFile || state.hasDatabaseUrl) {
    return 'keep';
  }
  return state.isLinkedWorktree && state.mainHasEnvFile ? 'link' : 'missing';
}

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function mainCheckout(): string {
  const result = spawnSync(
    'git',
    ['rev-parse', '--path-format=absolute', '--git-common-dir'],
    { encoding: 'utf8' },
  );
  if (result.status !== 0) {
    fail(`not a git repository: ${result.stderr.trim()}`);
  }
  return dirname(result.stdout.trim());
}

function prepareEnv(root: string, main: string): void {
  const envFile = join(root, '.env');
  const mainEnvFile = join(main, '.env');
  const action = planEnv({
    hasEnvFile: existsSync(envFile),
    hasDatabaseUrl: process.env['DATABASE_URL'] !== undefined,
    isLinkedWorktree: root !== main,
    mainHasEnvFile: existsSync(mainEnvFile),
  });
  if (action === 'missing') {
    fail(`no .env: run \`cp .env.example .env\` in ${main}`);
  }
  if (action === 'link') {
    symlinkSync(mainEnvFile, envFile);
  }
}

function install(root: string): void {
  const result = spawnSync(
    'pnpm',
    ['install', '--frozen-lockfile', '--prefer-offline'],
    { cwd: root, stdio: 'inherit' },
  );
  if (result.status !== 0) {
    fail('pnpm install failed');
  }
}

export function answers(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect({ host, port, timeout: POSTGRES_TIMEOUT_MS });
    const finish = (reachable: boolean): void => {
      socket.destroy();
      resolve(reachable);
    };
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
  });
}

async function requirePostgres(root: string, main: string): Promise<void> {
  if (process.env['DATABASE_URL'] === undefined) {
    process.loadEnvFile(join(root, '.env'));
  }
  const { hostname, port } = new URL(process.env['DATABASE_URL'] ?? '');
  if (!(await answers(hostname, Number(port || 5432)))) {
    fail(
      `Postgres does not answer at ${hostname}:${port}: run \`pnpm db:up\` in ${main} (Docker must be running, never start Docker Desktop yourself)`,
    );
  }
}

if (import.meta.main) {
  const root = join(import.meta.dirname, '..');
  const main = mainCheckout();
  prepareEnv(root, main);
  install(root);
  await requirePostgres(root, main);
  process.stdout.write('Ready: pnpm check and pnpm verify can run here.\n');
}
