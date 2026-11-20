import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { replayLockFile, tryLock, withReplayLock } from './replay-lock.ts';

const lockIn = (): string =>
  join(mkdtempSync(join(tmpdir(), 'replay-lock-')), 'verify-replay.lock');

const finishedPid = (): number => {
  const { pid } = spawnSync(process.execPath, ['-e', '']);
  if (pid === undefined) throw new Error('no pid');
  return pid;
};

describe('tryLock', () => {
  it('takes a free lock and records its holder', () => {
    const file = lockIn();

    expect(tryLock(file, 4242)).toBe(true);
    expect(readFileSync(file, 'utf8')).toBe('4242');
  });

  it('leaves a lock held by a running replay', () => {
    const file = lockIn();
    writeFileSync(file, String(process.pid));

    expect(tryLock(file, 4242)).toBe(false);
    expect(readFileSync(file, 'utf8')).toBe(String(process.pid));
  });

  it('takes over a lock whose replay is gone', () => {
    const file = lockIn();
    writeFileSync(file, String(finishedPid()));

    expect(tryLock(file, 4242)).toBe(true);
    expect(readFileSync(file, 'utf8')).toBe('4242');
  });

  it('waits on a lock still being written', () => {
    const file = lockIn();
    writeFileSync(file, '');

    expect(tryLock(file, 4242)).toBe(false);
  });
});

describe('withReplayLock', () => {
  it('holds the lock while the replay runs and frees it after', () => {
    const file = lockIn();

    const held = withReplayLock(() => existsSync(file), file);

    expect(held).toBe(true);
    expect(existsSync(file)).toBe(false);
  });

  it('frees the lock when the replay throws', () => {
    const file = lockIn();

    expect(() =>
      withReplayLock(() => {
        throw new Error('replay failed');
      }, file),
    ).toThrow('replay failed');
    expect(existsSync(file)).toBe(false);
  });
});

describe('replayLockFile', () => {
  it('lives in the git directory every worktree shares', () => {
    expect(replayLockFile()).toMatch(/\.git[/\\]verify-replay\.lock$/);
  });
});
