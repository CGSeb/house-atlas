import { describe, expect, it } from 'vitest';
import { MAX_STOP_BLOCKS, decideStop, hasWorkToCheck } from './stop-gate.ts';

describe('hasWorkToCheck', () => {
  it('finds nothing on a clean tree level with origin/main', () => {
    expect(hasWorkToCheck('', '0\n')).toBe(false);
  });

  it('finds uncommitted changes', () => {
    expect(hasWorkToCheck(' M turbo.json\n', '0\n')).toBe(true);
  });

  it('finds commits that are not on origin/main', () => {
    expect(hasWorkToCheck('', '2\n')).toBe(true);
  });

  it('ignores an unknown commit count', () => {
    expect(hasWorkToCheck('', '')).toBe(false);
  });
});

describe('decideStop', () => {
  it('allows the stop when the check passes, whatever came before', () => {
    expect(decideStop(true, MAX_STOP_BLOCKS)).toBe('allow');
  });

  it('blocks a failing check until the limit', () => {
    expect(decideStop(false, 0)).toBe('block');
    expect(decideStop(false, MAX_STOP_BLOCKS - 1)).toBe('block');
  });

  it('gives up at the limit so the run can end', () => {
    expect(decideStop(false, MAX_STOP_BLOCKS)).toBe('give-up');
  });
});
