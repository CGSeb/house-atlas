import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  digestFile,
  findSession,
  listSessions,
  sessionsFolder,
} from './session-files.ts';

let folder: string;

function writeLog(path: string, prompt: string, ageSeconds: number): void {
  writeFileSync(
    path,
    JSON.stringify({ type: 'user', message: { content: prompt } }),
  );
  const time = Date.now() / 1000 - ageSeconds;
  utimesSync(path, time, time);
}

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'session-files-'));
  writeLog(join(folder, 'aaa111.jsonl'), 'Ancienne session', 100);
  writeLog(join(folder, 'bbb222.jsonl'), 'Lance build-feature', 10);
  mkdirSync(join(folder, 'bbb222', 'subagents'), { recursive: true });
  const agent = join(folder, 'bbb222', 'subagents', 'agent-ccc333');
  writeLog(`${agent}.jsonl`, 'Build #28', 5);
  writeFileSync(
    `${agent}.meta.json`,
    JSON.stringify({ agentType: 'general-purpose', description: 'Build #28' }),
  );
});

afterEach(() => {
  rmSync(folder, { recursive: true, force: true });
});

describe('sessionsFolder', () => {
  it('names the folder after the working directory', () => {
    expect(
      sessionsFolder('/home/me/house-atlas/.claude/worktrees/feat-1', '/h'),
    ).toBe('/h/.claude/projects/-home-me-house-atlas--claude-worktrees-feat-1');
  });
});

describe('findSession', () => {
  it('takes the most recent session by default', () => {
    expect(findSession(folder, undefined)).toBe(join(folder, 'bbb222.jsonl'));
  });

  it('finds a session or a subagent by id prefix', () => {
    expect(findSession(folder, 'aaa')).toBe(join(folder, 'aaa111.jsonl'));
    expect(findSession(folder, 'ccc')).toBe(
      join(folder, 'bbb222', 'subagents', 'agent-ccc333.jsonl'),
    );
    expect(findSession(folder, 'zzz')).toBeUndefined();
  });

  it('accepts a path to a log', () => {
    const path = join(folder, 'aaa111.jsonl');
    expect(findSession(folder, path)).toBe(path);
  });

  it('finds nothing in a missing folder', () => {
    expect(findSession(join(folder, 'missing'), undefined)).toBeUndefined();
  });
});

describe('listSessions', () => {
  it('lists the sessions, most recent first, with their first prompt', () => {
    const lines = listSessions(folder).split('\n');
    expect(lines[0]).toContain('bbb222');
    expect(lines[0]).toContain('Lance build-feature');
    expect(lines[1]).toContain('Ancienne session');
  });
});

describe('digestFile', () => {
  it('lists the subagents of a session', () => {
    expect(digestFile(join(folder, 'bbb222.jsonl'))).toContain(
      '- agent-ccc333 « Build #28 » (general-purpose',
    );
    expect(digestFile(join(folder, 'aaa111.jsonl'))).toContain(
      '## Subagents (0)\n\n- none',
    );
  });
});
