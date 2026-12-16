import { readdirSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { stopBrowserServer } from './browser-server.ts';
import { type Cli, oneOf, out, requireOption } from './cli.ts';
import { dropDatabase } from './database.ts';
import { stopTileServer } from './tile-server.ts';
import { stopGroup } from './processes.ts';
import {
  ROOT,
  type RunState,
  clearCurrent,
  evidenceRoot,
  readCurrentState,
  runDir,
  writeState,
} from './state.ts';
import { SERVICES } from './vocabulary.ts';

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(ROOT, join(entry.parentPath, entry.name)))
    .sort();
}

/** Lists the proof files of the current run. */
export function evidence(): void {
  const state = readCurrentState();
  out({ run: state.runId, files: listFiles(evidenceRoot(state.runId)) });
}

/** Stops one server of the run, to show what a user sees when it is down. */
export function stop(cli: Cli): void {
  const state = readCurrentState();
  const service = oneOf(requireOption(cli, 'service'), SERVICES, '--service');
  const pid = service === 'api' ? state.apiPid : state.webPid;
  stopGroup(pid);
  writeState(
    service === 'api'
      ? { ...state, apiPid: undefined }
      : { ...state, webPid: undefined },
  );
  out({ stopped: service, pid });
}

export async function stopRun(state: RunState): Promise<void> {
  stopGroup(state.apiPid);
  stopGroup(state.webPid);
  stopBrowserServer(state.container);
  stopTileServer(state);
  await dropDatabase(state.database);
}

export async function teardown(): Promise<void> {
  const state = readCurrentState();
  await stopRun(state);
  for (const file of ['browser-state.json', 'browser-session.json']) {
    rmSync(join(runDir(state.runId), file), { force: true });
  }
  clearCurrent();
  out({
    tornDown: state.runId,
    evidenceKept: relative(ROOT, evidenceRoot(state.runId)),
    files: listFiles(evidenceRoot(state.runId)).length,
  });
}
