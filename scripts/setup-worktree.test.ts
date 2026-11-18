import { describe, expect, it } from 'vitest';
import { type EnvState, planEnv } from './setup-worktree.ts';

const FRESH_WORKTREE: EnvState = {
  hasEnvFile: false,
  hasDatabaseUrl: false,
  isLinkedWorktree: true,
  mainHasEnvFile: true,
};

describe('planEnv', () => {
  it('links the main checkout .env into a fresh worktree', () => {
    expect(planEnv(FRESH_WORKTREE)).toBe('link');
  });

  it('keeps an existing .env', () => {
    expect(planEnv({ ...FRESH_WORKTREE, hasEnvFile: true })).toBe('keep');
  });

  it('needs no file when DATABASE_URL is set', () => {
    expect(planEnv({ ...FRESH_WORKTREE, hasDatabaseUrl: true })).toBe('keep');
  });

  it('reports a main checkout without .env', () => {
    expect(planEnv({ ...FRESH_WORKTREE, isLinkedWorktree: false })).toBe(
      'missing',
    );
  });

  it('reports a worktree whose main checkout has no .env', () => {
    expect(planEnv({ ...FRESH_WORKTREE, mainHasEnvFile: false })).toBe(
      'missing',
    );
  });
});
