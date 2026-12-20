import { describe, expect, it } from 'vitest';
import { seedsOf, stressOptions, summaryOf } from './stress.ts';

describe('stressOptions', () => {
  it('runs 10 times from a random seed by default', () => {
    expect(stressOptions([], () => 42)).toEqual({ runs: 10, seed: 42 });
  });

  it('reads the number of runs and the first seed', () => {
    expect(stressOptions(['--runs', '3', '--seed', '7'])).toEqual({
      runs: 3,
      seed: 7,
    });
  });

  it.each([
    ['--runs', '0'],
    ['--runs', 'many'],
    ['--seed', '1.5'],
    ['--seed', ''],
  ])('refuses %s %s', (name, value) => {
    expect(() => stressOptions([name, value])).toThrow('takes a whole number');
  });
});

describe('seedsOf', () => {
  it('gives each run its own seed', () => {
    expect(seedsOf({ runs: 3, seed: 7 })).toEqual([7, 8, 9]);
  });
});

describe('summaryOf', () => {
  it('gives the command that replays each failed run', () => {
    expect(summaryOf([7, 8], [])).toBe('Stress: 2 runs passed.\n');
    expect(summaryOf([7, 8], [8])).toContain('pnpm stress --runs 1 --seed 8');
  });
});
