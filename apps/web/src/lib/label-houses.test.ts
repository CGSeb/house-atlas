import { describe, expect, it } from 'vitest';
import { labelHouses } from './label-houses';

type Label = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

function energyLabels(counts: Partial<Record<Label, number>>) {
  const entries = Object.entries(counts).flatMap(([label, count]) =>
    isLabel(label) && count !== undefined ? [{ label, count }] : [],
  );
  return {
    diagnoses: entries.reduce((total, { count }) => total + count, 0),
    counts: entries,
  };
}

const isLabel = (value: string): value is Label => /^[A-G]$/.test(value);

const walls = (counts: Partial<Record<Label, number>>) =>
  Object.fromEntries(
    labelHouses(energyLabels(counts)).map(({ label, wall }) => [label, wall]),
  );

describe('labelHouses', () => {
  it('gives each of the seven labels a wall proportional to its count, 485 diagnoses in all', () => {
    const counts = { A: 12, B: 48, C: 140, D: 160, E: 80, F: 30, G: 15 };

    const shares = walls(counts);

    expect(Object.keys(shares)).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
    expect(shares.D).toBe(1);
    for (const [label, count] of Object.entries(counts)) {
      expect(shares[label]).toBeCloseTo(count / 160, 10);
    }
  });

  it('keeps 485 and 7 in proportion', () => {
    expect(walls({ A: 485, G: 7 })).toMatchObject({ A: 1, G: 7 / 485 });
  });

  it('gives no wall to a label at zero or missing', () => {
    expect(walls({ A: 0, B: 10 })).toMatchObject({ A: 0, B: 1, C: 0, G: 0 });
  });

  it('gives the whole height to a single label', () => {
    expect(walls({ E: 3 })).toEqual({
      A: 0,
      B: 0,
      C: 0,
      D: 0,
      E: 1,
      F: 0,
      G: 0,
    });
  });

  it('gives no wall at all when nothing is counted', () => {
    expect(Object.values(walls({}))).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it('reads each label with its count and share', () => {
    const readings = labelHouses(
      energyLabels({ A: 31, B: 1, C: 549, D: 0, E: 2 }),
    ).map(({ reading }) => reading);

    expect(readings).toEqual([
      'Étiquette A : 31 diagnostics, 5 %',
      'Étiquette B : 1 diagnostic, < 1 %',
      'Étiquette C : 549 diagnostics, 94 %',
      'Étiquette D : 0 diagnostic, 0 %',
      'Étiquette E : 2 diagnostics, < 1 %',
      'Étiquette F : 0 diagnostic, 0 %',
      'Étiquette G : 0 diagnostic, 0 %',
    ]);
  });
});
