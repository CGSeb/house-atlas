import { describe, expect, it } from 'vitest';
import { CHECKS, evaluateCheck, everyCommune } from './checks.ts';

const check = { id: 'join', minimum: 0.9 };

describe('evaluateCheck', () => {
  it('passes at the minimum', () => {
    expect(evaluateCheck(check, { matched: 9, total: 10 })).toMatchObject({
      rate: 0.9,
      passed: true,
    });
  });

  it('fails below the minimum', () => {
    expect(evaluateCheck(check, { matched: 8, total: 10 }).passed).toBe(false);
  });

  it('fails on an empty table', () => {
    const empty = { id: 'join', minimum: 0 };
    expect(evaluateCheck(empty, { matched: 0, total: 0 }).passed).toBe(false);
  });
});

describe('everyCommune', () => {
  it('expects every commune of the territory', () => {
    expect(everyCommune('address', ['31044', '31555', '31069']).sql).toContain(
      `ARRAY['31044', '31555', '31069']))::int AS matched, 3 AS total`,
    );
  });
});

describe('CHECKS', () => {
  it('have unique ids and a real minimum', () => {
    expect(new Set(CHECKS.map(({ id }) => id)).size).toBe(CHECKS.length);
    expect(CHECKS.every(({ minimum }) => minimum >= 0.8)).toBe(true);
  });
});
