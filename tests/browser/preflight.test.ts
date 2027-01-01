import { describe, expect, it, vi } from 'vitest';
import { type CommandResult, DOCKER_DOWN, requireDocker } from './preflight.ts';

const answered: CommandResult = { status: 0, timedOut: false };
const timedOut: CommandResult = { status: null, timedOut: true };

describe('requireDocker', () => {
  it('passes when docker info answers', () => {
    expect(() => requireDocker(() => answered)).not.toThrow();
  });

  it('names Docker and how to start it when the daemon refuses, without trying again', () => {
    const run = vi.fn<() => CommandResult>(() => ({
      status: 1,
      timedOut: false,
    }));
    expect(() => requireDocker(run)).toThrow(DOCKER_DOWN);
    expect(DOCKER_DOWN).toContain('start Docker');
    expect(run).toHaveBeenCalledOnce();
  });

  it('fails at once the same way when docker is missing', () => {
    const run = vi.fn<() => CommandResult>(() => ({
      status: null,
      timedOut: false,
    }));
    expect(() => requireDocker(run)).toThrow(DOCKER_DOWN);
    expect(run).toHaveBeenCalledOnce();
  });

  it('waits for a slow daemon that answers after timing out', () => {
    const run = vi
      .fn<() => CommandResult>()
      .mockReturnValueOnce(timedOut)
      .mockReturnValueOnce(timedOut)
      .mockReturnValueOnce(answered);
    expect(() => requireDocker(run)).not.toThrow();
    expect(run).toHaveBeenCalledTimes(3);
  });

  it('gives up with the same message when docker info keeps timing out', () => {
    const run = vi.fn<() => CommandResult>(() => timedOut);
    expect(() => requireDocker(run)).toThrow(DOCKER_DOWN);
    expect(run).toHaveBeenCalledTimes(4);
  });
});
