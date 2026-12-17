import { describe, expect, it } from 'vitest';
import { drawnHeightLabel, heightLabel } from './building-height';

describe('building height', () => {
  it.each([
    [5.6, 'environ 6 m'],
    [0.5, 'environ 1 m'],
    [0.4, 'Hauteur non renseignée'],
    [9, 'environ 9 m'],
    [null, 'Hauteur non renseignée'],
  ])('rounds the height %s to the meter', (height, expected) => {
    expect(heightLabel(height)).toBe(expected);
  });

  it.each([
    [{ height: 12.4, levelCount: 2 }, 'environ 12 m'],
    [{ height: 12.4, levelCount: null }, 'environ 12 m'],
    [
      { height: null, levelCount: 3 },
      'environ 9 m, estimée d’après ses 3 niveaux',
    ],
    [
      { height: null, levelCount: 1 },
      'environ 3 m, estimée d’après son niveau',
    ],
    [{ height: null, levelCount: null }, 'Hauteur non renseignée'],
  ])('says the drawn height of %o', (building, expected) => {
    expect(drawnHeightLabel(building)).toBe(expected);
  });
});
