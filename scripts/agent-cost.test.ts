import { describe, expect, it } from 'vitest';
import { costOf, formatReport, usageOf } from './agent-cost.ts';

function call(
  id: string,
  timestamp: string,
  usage: Record<string, number>,
  model = 'claude-opus-5-5',
): string {
  return JSON.stringify({
    type: 'assistant',
    timestamp,
    message: { id, model, usage },
  });
}

const log = [
  call('a', '2026-11-20T10:00:00Z', {
    input_tokens: 10,
    cache_creation_input_tokens: 1000,
    cache_read_input_tokens: 0,
    output_tokens: 50,
  }),
  call('a', '2026-11-20T10:00:01Z', {
    input_tokens: 10,
    cache_creation_input_tokens: 1000,
    cache_read_input_tokens: 0,
    output_tokens: 200,
  }),
  call('b', '2026-11-20T11:00:00Z', {
    input_tokens: 5,
    cache_creation_input_tokens: 100,
    cache_read_input_tokens: 1_000_000,
    output_tokens: 100,
  }),
  JSON.stringify({ type: 'user', message: { content: 'hello' } }),
  'not json',
].join('\n');

describe('usageOf', () => {
  it('counts each message once, with its last usage', () => {
    expect(usageOf(log)).toEqual({
      calls: 2,
      input: 15,
      cacheWrite: 1100,
      cacheRead: 1_000_000,
      output: 300,
      models: ['claude-opus-5-5'],
    });
  });

  it('keeps only the calls of a time window', () => {
    expect(usageOf(log, { since: '2026-11-20T10:30:00Z' }).calls).toBe(1);
    expect(usageOf(log, { until: '2026-11-20T10:30:00Z' }).output).toBe(200);
  });
});

describe('costOf', () => {
  it('prices each kind of token at the rate of its model', () => {
    expect(costOf(usageOf(log))).toBeCloseTo(
      (15 * 4 + 1100 * 5 + 1_000_000 * 0.2 + 300 * 20) / 1_000_000,
    );
  });

  it('gives no cost to an unknown or mixed model', () => {
    const mixed = `${log}\n${call('c', '2026-11-20T12:00:00Z', { output_tokens: 1 }, 'claude-haiku-5-5')}`;
    expect(costOf(usageOf(mixed))).toBeUndefined();
    expect(
      costOf(usageOf(call('d', '2026-11-20T12:00:00Z', {}, 'other'))),
    ).toBeUndefined();
  });
});

describe('formatReport', () => {
  it('writes one row per agent and a total', () => {
    const report = formatReport([
      { name: 'Build #28', usage: usageOf(log) },
      {
        name: 'Ship #28',
        usage: usageOf(
          call(
            'e',
            '2026-11-20T12:00:00Z',
            { output_tokens: 1000 },
            'claude-haiku-5-5',
          ),
        ),
      },
    ]);
    expect(report).toContain(
      '| Build #28 | opus-5-5 | 2 | 0.0 k | 1.1 k | 1.00 M | 0.3 k | 1.00 M | 0.21 $ |',
    );
    expect(report).toContain('| Ship #28 | haiku-5-5 | 1 |');
    expect(report).toContain('| **Total** | opus-5-5, haiku-5-5 | 3 |');
  });
});
