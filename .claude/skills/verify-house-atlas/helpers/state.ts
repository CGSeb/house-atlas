import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { UsageError } from './cli.ts';

export const ROOT = join(import.meta.dirname, '..', '..', '..', '..');
const VERIFY_DIR = join(ROOT, '.verify');
const CURRENT_FILE = join(VERIFY_DIR, 'current');

const RunStateSchema = z.object({
  runId: z.string(),
  startedAt: z.string(),
  head: z.string(),
  database: z.string(),
  databaseUrl: z.string(),
  apiPort: z.number(),
  webPort: z.number(),
  browserPort: z.number(),
  tilePort: z.number(),
  container: z.string(),
  dataset: z.enum(['pilot']).optional(),
  offlineBasemap: z.boolean().optional(),
  apiPid: z.number().optional(),
  webPid: z.number().optional(),
});

export type RunState = z.infer<typeof RunStateSchema>;

/** Without this file the front answers normally but the map stays blank. */
export const MAP_WORKER_PATH = '/maplibre/maplibre-gl-worker.mjs';

export function runDir(runId: string): string {
  return join(VERIFY_DIR, runId);
}

export function evidenceRoot(runId: string): string {
  return join(runDir(runId), 'evidence');
}

export function newRunId(): string {
  const stamp = new Date().toISOString().slice(0, 19).replaceAll(/[-:T]/g, '');
  return `${stamp}-${Math.random().toString(16).slice(2, 6)}`;
}

export function saveState(state: RunState): void {
  mkdirSync(evidenceRoot(state.runId), { recursive: true });
  writeFileSync(
    join(runDir(state.runId), 'state.json'),
    JSON.stringify(state, null, 2),
  );
}

export function writeState(state: RunState): void {
  saveState(state);
  writeFileSync(CURRENT_FILE, state.runId);
}

/** The run `launch` started last, or undefined when there is none. */
export function findCurrentState(): RunState | undefined {
  if (!existsSync(CURRENT_FILE)) {
    return undefined;
  }
  const runId = readFileSync(CURRENT_FILE, 'utf8').trim();
  const file = join(runDir(runId), 'state.json');
  if (!existsSync(file)) {
    return undefined;
  }
  const parsed: unknown = JSON.parse(readFileSync(file, 'utf8'));
  return RunStateSchema.parse(parsed);
}

export function readCurrentState(): RunState {
  const state = findCurrentState();
  if (state === undefined) {
    throw new UsageError('no run: start one with `pnpm verify launch`');
  }
  return state;
}

export function clearCurrent(): void {
  rmSync(CURRENT_FILE, { force: true });
}

/** URLs of the instance: `browser` is how the browser container reaches the front. */
export function urls(state: RunState): {
  api: string;
  web: string;
  browser: string;
  tiles: string;
} {
  return {
    api: `http://127.0.0.1:${state.apiPort}`,
    web: `http://127.0.0.1:${state.webPort}`,
    browser: `http://host.docker.internal:${state.webPort}`,
    tiles: `http://127.0.0.1:${state.tilePort}`,
  };
}
