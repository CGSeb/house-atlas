import { describe, expect, it } from 'vitest';
import { ENERGY_COLORS, energyColor, labelColors } from './energy-labels';

describe('energyColor', () => {
  it('gives the color of a label', () => {
    expect(energyColor('D')).toBe(ENERGY_COLORS.D);
  });

  it('knows nothing of another value', () => {
    expect(energyColor('Z')).toBeUndefined();
  });
});

describe('labelColors', () => {
  it('writes an energy label in black on its color', () => {
    expect(labelColors('G', 'energy')).toEqual({
      background: ENERGY_COLORS.G,
      text: '#000000',
    });
  });

  it('writes a dark climate label in white', () => {
    expect(labelColors('A', 'climate')?.text).toBe('#000000');
    expect(labelColors('G', 'climate')?.text).toBe('#ffffff');
  });

  it('knows nothing of a value off the scale', () => {
    expect(labelColors('Z', 'climate')).toBeUndefined();
  });
});
