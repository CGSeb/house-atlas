import { describe, expect, it } from 'vitest';
import { DOCKER_DOWN, requireDocker } from './preflight.ts';

describe('requireDocker', () => {
  it('passes when docker info answers', () => {
    expect(() => requireDocker(() => ({ status: 0 }))).not.toThrow();
  });

  it('names Docker and how to start it when the daemon refuses', () => {
    expect(() => requireDocker(() => ({ status: 1 }))).toThrow(DOCKER_DOWN);
    expect(DOCKER_DOWN).toContain('start Docker');
  });

  it('fails the same way when docker is missing or times out', () => {
    expect(() => requireDocker(() => ({ status: null }))).toThrow(DOCKER_DOWN);
  });
});
