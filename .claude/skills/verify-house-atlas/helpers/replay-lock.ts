import { execFileSync } from 'node:child_process';
import { closeSync, openSync, readFileSync, rmSync, writeSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { isAlive } from './processes.ts';
import { ROOT } from './state.ts';

const POLL_MS = 2000;

export function replayLockFile(): string {
  const common = execFileSync('git', ['rev-parse', '--git-common-dir'], {
    cwd: ROOT,
    encoding: 'utf8',
  }).trim();
  return join(resolve(ROOT, common), 'verify-replay.lock');
}

function isTaken(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'EEXIST';
}

function holderIsGone(file: string): boolean {
  let text: string;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    return false;
  }
  if (text === '') return false;
  const pid = Number(text);
  return !Number.isInteger(pid) || pid <= 0 || !isAlive(pid);
}

export function tryLock(file: string, pid = process.pid): boolean {
  try {
    const descriptor = openSync(file, 'wx');
    writeSync(descriptor, String(pid));
    closeSync(descriptor);
    return true;
  } catch (error) {
    if (!isTaken(error)) throw error;
  }
  if (!holderIsGone(file)) return false;
  rmSync(file, { force: true });
  return tryLock(file, pid);
}

const sleep = (ms: number): void => {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
};

export function withReplayLock<T>(run: () => T, file = replayLockFile()): T {
  let told = false;
  while (!tryLock(file)) {
    if (!told) {
      writeSync(2, `waiting for another replay to finish (${file})\n`);
      told = true;
    }
    sleep(POLL_MS);
  }
  try {
    return run();
  } finally {
    rmSync(file, { force: true });
  }
}
