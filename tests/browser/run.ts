import { type ChildProcess, spawn } from 'node:child_process';
import { rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pingDatabase } from '@house-atlas/verify/database.ts';
import { newState, startApp } from '@house-atlas/verify/launch.ts';
import {
  ROOT,
  type RunState,
  runDir,
  saveState,
  urls,
} from '@house-atlas/verify/state.ts';
import { stopRun } from '@house-atlas/verify/teardown.ts';
import { playwrightArguments } from './cli-arguments.ts';
import { requireDocker } from './preflight.ts';

const SUITE = import.meta.dirname;
const PLAYWRIGHT_CLI = join(SUITE, 'node_modules/@playwright/test/cli.js');
const RESULTS = relative(ROOT, join(SUITE, 'test-results'));
const SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP'] as const;
const INTERRUPTED = 130;
const STOP_GRACE_MS = 10_000;
const controller = new AbortController();

function say(line: string): void {
  process.stderr.write(`${line}\n`);
}

function runPlaywright(state: RunState, args: string[]): ChildProcess {
  return spawn(process.execPath, [PLAYWRIGHT_CLI, 'test', ...args], {
    cwd: SUITE,
    stdio: 'inherit',
    detached: true,
    env: {
      ...process.env,
      BROWSER_TESTS_BASE_URL: urls(state).browser,
      BROWSER_TESTS_WS_ENDPOINT: `ws://127.0.0.1:${state.browserPort}/`,
    },
  });
}

function signalGroup(pid: number, signal: NodeJS.Signals): void {
  try {
    process.kill(-pid, signal);
  } catch {
    return;
  }
}

function stopPlaywright(child: ChildProcess | undefined): void {
  const pid = child?.pid;
  if (pid === undefined) {
    return;
  }
  signalGroup(pid, 'SIGINT');
  setTimeout(() => signalGroup(pid, 'SIGKILL'), STOP_GRACE_MS).unref();
}

function exitCode(child: ChildProcess): Promise<number> {
  return new Promise((resolve) => {
    child.once('error', () => resolve(1));
    child.once('exit', (code) => resolve(code ?? 1));
  });
}

async function stopEverything(state: RunState, code: number): Promise<void> {
  try {
    await stopRun(state);
  } catch (error) {
    say(
      `could not remove the database ${state.database}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  if (code === 0) {
    rmSync(runDir(state.runId), { recursive: true, force: true });
  } else {
    say(`Launch and server logs: ${relative(ROOT, runDir(state.runId))}`);
  }
}

async function main(args: string[]): Promise<number> {
  requireDocker();
  await pingDatabase();
  const state = await newState({ dataset: 'pilot', owner: 'browser-tests' });
  let child: ChildProcess | undefined;
  const interrupt = (): void => {
    controller.abort();
    stopPlaywright(child);
  };
  SIGNALS.forEach((signal) => process.on(signal, interrupt));
  let code = 1;
  try {
    await startApp(state, { save: saveState, signal: controller.signal });
    child = runPlaywright(state, args);
    code = await exitCode(child);
    if (code !== 0 && !controller.signal.aborted) {
      say(`Traces and screenshots of the failed tests: ${RESULTS}`);
    }
  } finally {
    await stopEverything(state, code);
  }
  return controller.signal.aborted ? INTERRUPTED : code;
}

try {
  process.exitCode = await main(playwrightArguments(process.argv.slice(2)));
} catch (error) {
  say(
    controller.signal.aborted
      ? 'Interrupted: what the suite started is stopped and removed'
      : error instanceof Error
        ? error.message
        : String(error),
  );
  process.exitCode = controller.signal.aborted ? INTERRUPTED : 1;
}
