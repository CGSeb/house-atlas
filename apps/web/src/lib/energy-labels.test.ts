import { describe, expect, it } from 'vitest';
import { ENERGY_COLORS, energyColor } from './energy-labels';

describe('energyColor', () => {
  it('gives the color of a label', () => {
    expect(energyColor('D')).toBe(ENERGY_COLORS.D);
  });

  it('knows nothing of another value', () => {
    expect(energyColor('Z')).toBeUndefined();
  });
});
