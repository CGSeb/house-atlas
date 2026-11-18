import { describe, expect, it } from 'vitest';
import { parseStep } from './journey.ts';

describe('parseStep', () => {
  it('keeps quoted values together', () => {
    expect(parseStep('expect-text --text "Deux mots"')).toEqual([
      'expect-text',
      '--text',
      'Deux mots',
    ]);
  });
});
