import { describe, expect, it } from 'vitest';
import { ENERGY_COLORS, energyColor, labelColors } from './energy-labels';

describe('energyColor', () => {
  it('gives the color of a label', () => {
    expect(energyColor('D')).toBe(ENERGY_COLORS.D);
  });

  it('knows nothing of another value', () => {
    expect(energyColor('Z')).toBeUndefined();
  });

  it('softens the yellow of D and keeps the official colors of the other letters', () => {
    expect(ENERGY_COLORS).toEqual({
      A: '#319834',
      B: '#33cc31',
      C: '#cbfc34',
      D: '#f1e283',
      E: '#fbcc05',
      F: '#fc9935',
      G: '#fc0205',
    });
  });

  it('keeps the letter D readable in black', () => {
    const colors = labelColors('D', 'energy');
    expect(colors?.text).toBe('#000000');
    expect(
      contrast(colors?.text ?? '', colors?.background ?? ''),
    ).toBeGreaterThanOrEqual(7);
  });
});

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.039_28
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first: string, second: string): number {
  const [light = 0, dark = 0] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
}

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
