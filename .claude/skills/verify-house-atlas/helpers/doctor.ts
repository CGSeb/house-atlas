import { isBrowserServerRunning } from './browser-server.ts';
import { out } from './cli.ts';
import { readOnlyQuery } from './database.ts';
import { git, isAlive } from './processes.ts';
import {
  MAP_WORKER_PATH,
  type RunState,
  readCurrentState,
  urls,
} from './state.ts';

async function answers(
  url: string,
  expected: string,
): Promise<string | undefined> {
  try {
    const response = await fetch(url);
    const text = await response.text();
    return response.ok && text.includes(expected)
      ? undefined
      : `${url} answered ${response.status} without "${expected}"`;
  } catch (error) {
    return `${url} does not answer (${String(error)})`;
  }
}

async function migrationsApplied(state: RunState): Promise<string | undefined> {
  try {
    const rows = await readOnlyQuery(
      state.databaseUrl,
      'SELECT count(*)::int AS applied FROM drizzle.__drizzle_migrations',
    );
    return JSON.stringify(rows).includes('"applied":0')
      ? 'no migration applied'
      : undefined;
  } catch (error) {
    return `database ${state.database} unreachable (${String(error)})`;
  }
}

async function datasetLoaded(state: RunState): Promise<string | undefined> {
  if (state.dataset === undefined) {
    return undefined;
  }
  try {
    const rows = await readOnlyQuery(
      state.databaseUrl,
      'SELECT count(*)::int AS addresses FROM address',
    );
    return JSON.stringify(rows).includes('"addresses":0')
      ? `dataset ${state.dataset} is not loaded`
      : undefined;
  } catch (error) {
    return `dataset ${state.dataset} unreadable (${String(error)})`;
  }
}

/** Read-only: says whether the instance this skill launched is worth driving. Never fixes anything. */
export async function doctor(): Promise<void> {
  const state = readCurrentState();
  const head = git('rev-parse', 'HEAD');
  const checks = [
    isAlive(state.apiPid)
      ? undefined
      : `API process ${state.apiPid ?? '?'} is not running`,
    isAlive(state.webPid)
      ? undefined
      : `front process ${state.webPid ?? '?'} is not running`,
    isBrowserServerRunning(state.container)
      ? undefined
      : `browser container ${state.container} is not running`,
    head === state.head
      ? undefined
      : `HEAD moved since the build (${state.head.slice(0, 8)} -> ${head.slice(0, 8)}): relaunch to verify the current code`,
    await answers(`${urls(state).api}/health`, '"database":"up"'),
    await answers(urls(state).web, 'House Atlas'),
    await answers(`${urls(state).tiles}/catalog`, 'building_map'),
    await answers(`${urls(state).web}${MAP_WORKER_PATH}`, 'MapLibre'),
    await migrationsApplied(state),
    await datasetLoaded(state),
  ];
  const problems = checks.filter((problem) => problem !== undefined);
  const dirty =
    git('status', '--porcelain', '--', 'apps', 'packages').length > 0;
  out({
    run: state.runId,
    build: state.head.slice(0, 8),
    ...urls(state),
    ...(dirty
      ? {
          note: 'uncommitted changes under apps/ or packages/: the build includes them only if made before launch',
        }
      : {}),
    healthy: problems.length === 0,
    problems,
  });
  process.exitCode = problems.length === 0 ? 0 : 1;
}
