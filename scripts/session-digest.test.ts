import { describe, expect, it } from 'vitest';
import { digestSession, formatDigest, shorten } from './session-digest.ts';

const at = '2026-11-19T16:46:40.964Z';

function log(...entries: object[]): string {
  return entries.map((entry) => JSON.stringify(entry)).join('\n');
}

function toolUse(id: string, command: string): object {
  return {
    type: 'assistant',
    timestamp: at,
    message: {
      content: [{ type: 'tool_use', id, name: 'Bash', input: { command } }],
    },
  };
}

function toolResult(id: string, content: string, isError = false): object {
  return {
    type: 'user',
    timestamp: at,
    message: {
      content: [
        { type: 'tool_result', tool_use_id: id, content, is_error: isError },
      ],
    },
  };
}

describe('digestSession', () => {
  it('keeps what the person typed, not meta messages or commands', () => {
    const digest = digestSession(
      log(
        { type: 'user', timestamp: at, message: { content: 'Lance le build' } },
        { type: 'user', isMeta: true, message: { content: 'reminder' } },
        { type: 'user', message: { content: '<command-name>/compact' } },
      ),
    );
    expect(digest.signals).toEqual([
      { time: at, kind: 'user', text: 'Lance le build' },
    ]);
  });

  it('reports a failed tool call with its command', () => {
    const digest = digestSession(
      log(toolUse('a', 'pnpm check'), toolResult('a', 'Exit code 1', true)),
    );
    expect(digest.signals).toEqual([
      { time: at, kind: 'tool-error', text: 'Bash `pnpm check` → Exit code 1' },
    ]);
    expect(digest.calls).toEqual([
      { name: 'Bash', input: 'pnpm check', resultSize: 11 },
    ]);
  });

  it('tells a denied call from a failed one', () => {
    const digest = digestSession(
      log(
        toolUse('a', 'cat .env'),
        toolResult('a', 'Permission for this action was denied', true),
      ),
    );
    expect(digest.signals[0]?.kind).toBe('denied');
  });

  it('reports lint feedback, failed checks before stopping and guard verdicts', () => {
    const hookError = (hookName: string, blockingError: string): object => ({
      type: 'attachment',
      timestamp: at,
      attachment: {
        type: 'hook_blocking_error',
        hookName,
        blockingError: { blockingError },
      },
    });
    const digest = digestSession(
      log(
        hookError('PostToolUse:Edit', '[node after-edit.ts]: oxlint found x'),
        hookError('Stop', 'pnpm check fails\nok line\nknip: unused export'),
        {
          type: 'attachment',
          timestamp: at,
          attachment: {
            type: 'hook_success',
            hookName: 'PreToolUse:Bash',
            stdout: JSON.stringify({
              hookSpecificOutput: {
                permissionDecision: 'ask',
                permissionDecisionReason: 'Merging needs approval.',
              },
            }),
          },
        },
        { type: 'system', subtype: 'compact_boundary', timestamp: at },
      ),
    );
    expect(digest.signals.map(({ kind, text }) => `${kind}: ${text}`)).toEqual([
      'lint: oxlint found x',
      'check: pnpm check fails | knip: unused export',
      'guard: ask: Merging needs approval.',
      'compact: context compacted',
    ]);
  });

  it('skips lines that are not session entries', () => {
    const digest = digestSession(`not json\n\n${log({ nope: 1 })}`);
    expect(digest.signals).toEqual([]);
    expect(digest.start).toBe('');
  });
});

describe('formatDigest', () => {
  it('lists repeated commands and marks empty sections', () => {
    const calls = ['a', 'b', 'c'].map((id) => toolUse(id, 'pnpm check'));
    const text = formatDigest(digestSession(log(...calls)));
    expect(text).toContain('- 3× `pnpm check`');
    expect(text).toContain('## Signals (0)\n\n- none');
    expect(text).toContain('Bash 3');
  });
});

describe('shorten', () => {
  it('flattens whitespace and cuts long text', () => {
    expect(shorten('a\n  b', 10)).toBe('a b');
    expect(shorten('abcdef', 3)).toBe('abc…');
  });
});
