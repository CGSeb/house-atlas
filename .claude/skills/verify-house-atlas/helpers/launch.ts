import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  browserServerLogs,
  isBrowserServerRunning,
  startBrowserServer,
} from './browser-server.ts';
import { type Cli, UsageError, flag, oneOf, option, out } from './cli.ts';
import { createDatabase, databaseUrl } from './database.ts';
import { startTileServer } from './tile-server.ts';
import { connectBrowser } from './browser-connection.ts';
import {
  freePort,
  git,
  isAlive,
  run,
  startDetached,
  waitFor,
} from './processes.ts';
import {
  MAP_WORKER_PATH,
  ROOT,
  type RunState,
  findCurrentState,
  newRunId,
  runDir,
  urls,
  writeState,
} from './state.ts';

const READY_TIMEOUT_MS = 90_000;
const BROWSER_ATTEMPT_MS = 5_000;
const DATASETS = ['pilot'] as const;

function refuseIfRunning(): void {
  const current = findCurrentState();
  if (
    current !== undefined &&
    (isAlive(current.apiPid) || isAlive(current.webPid))
  ) {
    throw new UsageError(
      `run ${current.runId} is still up: drive it, or run \`pnpm verify teardown\` first`,
    );
  }
}

export interface RunOptions {
  dataset?: RunState['dataset'];
  offlineBasemap?: boolean;
  owner?: string;
}

export async function newState({
  dataset,
  offlineBasemap = false,
  owner = 'verify',
}: RunOptions): Promise<RunState> {
  const id = newRunId();
  const database = `house_atlas_${owner}_${id}`.replaceAll('-', '_');
  return {
    runId: owner === 'verify' ? id : `${owner}-${id}`,
    startedAt: new Date().toISOString(),
    head: git('rev-parse', 'HEAD'),
    database,
    databaseUrl: databaseUrl(database),
    apiPort: await freePort(),
    webPort: await freePort(),
    browserPort: await freePort(),
    tilePort: await freePort(),
    container: `house-atlas-${owner}-${id}`,
    ...(dataset === undefined ? {} : { dataset }),
    ...(offlineBasemap ? { offlineBasemap } : {}),
  };
}

interface Step {
  name: string;
  command: string;
  args: string[];
  env?: NodeJS.ProcessEnv;
}

function step(state: RunState, { name, command, args, env }: Step): void {
  const result = run(command, args, env === undefined ? {} : { env });
  writeFileSync(join(runDir(state.runId), `${name}.log`), result.output);
  if (result.status !== 0) {
    throw new Error(
      `${name} failed (log: .verify/${state.runId}/${name}.log):\n${result.output.split('\n').slice(-20).join('\n')}`,
    );
  }
}

/** Loads the frozen territory through the real pipeline, and fails when its joins degrade. */
function loadDataset(state: RunState): void {
  const env = { ...process.env, DATABASE_URL: state.databaseUrl };
  for (const name of ['load', 'validate']) {
    step(state, {
      name: `dataset-${name}`,
      command: 'pnpm',
      args: ['--filter', '@house-atlas/pipeline', name],
      env,
    });
  }
}

function startServers(state: RunState): void {
  const dir = runDir(state.runId);
  rmSync(join(ROOT, 'apps/web/.next/server/route-cache'), {
    recursive: true,
    force: true,
  });
  const env = { ...process.env, NODE_ENV: 'production', NO_COLOR: '1' };
  state.apiPid = startDetached(process.execPath, ['dist/main.js'], {
    cwd: join(ROOT, 'apps/api'),
    env: {
      ...env,
      PORT: String(state.apiPort),
      DATABASE_URL: state.databaseUrl,
      WEB_ORIGIN: urls(state).browser,
    },
    logFile: join(dir, 'api.log'),
  });
  state.webPid = startDetached(
    process.execPath,
    [
      'node_modules/next/dist/bin/next',
      'start',
      '--hostname',
      '0.0.0.0',
      '--port',
      String(state.webPort),
    ],
    {
      cwd: join(ROOT, 'apps/web'),
      env: { ...env, API_URL: urls(state).api, MARTIN_URL: urls(state).tiles },
      logFile: join(dir, 'web.log'),
    },
  );
}

async function apiIsUsable(state: RunState): Promise<boolean> {
  const response = await fetch(`${urls(state).api}/health`);
  const body: unknown = await response.json();
  return JSON.stringify(body).includes('"database":"up"');
}

const OUTAGE_BANNER = 'Le service est momentanément indisponible';

async function webIsUsable(state: RunState): Promise<boolean> {
  const response = await fetch(urls(state).web);
  const page = await response.text();
  return (
    response.ok && page.includes('House Atlas') && !page.includes(OUTAGE_BANNER)
  );
}

async function mapWorkerIsServed(state: RunState): Promise<boolean> {
  const response = await fetch(`${urls(state).web}${MAP_WORKER_PATH}`);
  return response.ok;
}

async function tilesAreServed(state: RunState): Promise<boolean> {
  const response = await fetch(`${urls(state).tiles}/catalog`);
  return response.ok && (await response.text()).includes('building_map');
}

/** The browser reaches the front through Docker, which can lag behind the server being up. */
async function browserIsUsable(state: RunState): Promise<boolean> {
  const browser = await connectBrowser(state);
  try {
    const page = await browser.newPage();
    const response = await page.goto(urls(state).browser, {
      timeout: BROWSER_ATTEMPT_MS,
    });
    return response?.ok() === true;
  } finally {
    await browser.close();
  }
}

function lastLines(state: RunState, file: string): string {
  return readFileSync(join(runDir(state.runId), file), 'utf8')
    .split('\n')
    .slice(-15)
    .join('\n');
}

/** Ready means usable: the API reaches its database, the page shows it, and a browser connects. */
async function waitUntilUsable(
  state: RunState,
  signal?: AbortSignal,
): Promise<void> {
  const conditions: [() => Promise<boolean>, () => string][] = [
    [
      () => apiIsUsable(state),
      () =>
        `the API never reported its database up:\n${lastLines(state, 'api.log')}`,
    ],
    [
      () => webIsUsable(state),
      () =>
        `the front never answered without its outage banner:\n${lastLines(state, 'web.log')}`,
    ],
    [
      () => tilesAreServed(state),
      () => 'the tile server never published building_map',
    ],
    [
      () => mapWorkerIsServed(state),
      () =>
        `the front never served ${MAP_WORKER_PATH}: the map would stay blank`,
    ],
    [
      () =>
        Promise.resolve(isBrowserServerRunning(state.container)).then(
          (up) => up && browserIsUsable(state),
        ),
      () =>
        `the browser never reached the front:\n${browserServerLogs(state.container)}`,
    ],
  ];
  for (const [check, describe] of conditions) {
    await waitFor(check, READY_TIMEOUT_MS, describe, signal);
  }
}

export interface StartHooks {
  save: (state: RunState) => void;
  signal?: AbortSignal;
}

export async function startApp(
  state: RunState,
  { save, signal }: StartHooks,
): Promise<void> {
  save(state);
  await createDatabase(state.database);
  signal?.throwIfAborted();
  step(state, {
    name: 'migrate',
    command: 'pnpm',
    args: ['--filter', '@house-atlas/api', 'db:migrate'],
    env: { ...process.env, DATABASE_URL: state.databaseUrl },
  });
  if (state.dataset !== undefined) {
    loadDataset(state);
  }
  step(state, { name: 'build', command: 'pnpm', args: ['build'] });
  state.tilePort = await startTileServer(state);
  signal?.throwIfAborted();
  startServers(state);
  save(state);
  state.browserPort = await startBrowserServer(
    state.container,
    state.browserPort,
  );
  save(state);
  signal?.throwIfAborted();
  await waitUntilUsable(state, signal);
}

export async function launch(cli: Cli): Promise<void> {
  refuseIfRunning();
  const requested = option(cli, 'dataset');
  const state = await newState({
    ...(requested === undefined
      ? {}
      : { dataset: oneOf(requested, DATASETS, '--dataset') }),
    offlineBasemap: flag(cli, 'offline-basemap'),
  });
  await startApp(state, { save: writeState });
  out({
    ready: true,
    runId: state.runId,
    web: urls(state).web,
    browserSees: urls(state).browser,
    api: urls(state).api,
    tiles: urls(state).tiles,
    database: state.database,
    dataset: state.dataset ?? 'empty',
    evidence: `.verify/${state.runId}/evidence`,
  });
}
