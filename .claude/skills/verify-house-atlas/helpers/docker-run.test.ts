import { describe, expect, it, vi } from 'vitest';
import { publishOnAvailablePort } from './docker-run.ts';
import type { RunResult } from './processes.ts';

const refused: RunResult = { status: 125, output: 'ports are not available' };
const other: RunResult = { status: 125, output: 'no such image' };
const started: RunResult = { status: 0, output: 'id' };

function attempts(...results: RunResult[]) {
  const start = vi.fn<(port: number) => RunResult>();
  for (const result of results) {
    start.mockReturnValueOnce(result);
  }
  let next = 2000;
  return {
    port: 1000,
    start,
    remove: vi.fn<() => void>(),
    nextPort: vi.fn<() => Promise<number>>(() => {
      next += 1;
      return Promise.resolve(next);
    }),
  };
}

describe('publishOnAvailablePort', () => {
  it('moves to another port and removes the failed container', async () => {
    const run = attempts(refused, refused, started);
    await expect(publishOnAvailablePort(run)).resolves.toEqual({
      result: started,
      port: 2002,
    });
    expect(run.start.mock.calls).toEqual([[1000], [2001], [2002]]);
    expect(run.remove).toHaveBeenCalledTimes(2);
  });

  it('does not retry another error', async () => {
    const run = attempts(other);
    await expect(publishOnAvailablePort(run)).resolves.toEqual({
      result: other,
      port: 1000,
    });
    expect(run.start).toHaveBeenCalledTimes(1);
  });

  it('gives up after its last attempt', async () => {
    const run = attempts(refused, refused, refused, refused, refused, refused);
    const { result } = await publishOnAvailablePort(run);
    expect(result).toBe(refused);
    expect(run.start).toHaveBeenCalledTimes(6);
  });
});
