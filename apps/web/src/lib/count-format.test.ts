import { describe, expect, it } from 'vitest';
import { formatWholeNumber, plural } from './count-format';

describe('count format', () => {
  it('groups thousands the French way and rounds to a whole number', () => {
    expect(formatWholeNumber(7186.4)).toBe('7 186');
  });

  it('keeps the singular up to one and the plural above', () => {
    expect(plural(0, 'quartier', 'quartiers')).toBe('0 quartier');
    expect(plural(1, 'quartier', 'quartiers')).toBe('1 quartier');
    expect(plural(9, 'quartier', 'quartiers')).toBe('9 quartiers');
  });
});
