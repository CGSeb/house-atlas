import { describe, expect, it } from 'vitest';
import { barShare, meteredDetail } from './electricity-format';

describe('barShare', () => {
  it('is proportional to the value, the maximum filling the track', () => {
    expect(barShare(2360, 2360)).toBe(100);
    expect(barShare(1180, 2360)).toBe(50);
    expect(barShare(590, 2360)).toBe(25);
  });

  it('draws nothing without a maximum or for a negative value', () => {
    expect(barShare(0, 0)).toBe(0);
    expect(barShare(100, 0)).toBe(0);
    expect(barShare(-5, 100)).toBe(0);
  });
});

describe('meteredDetail', () => {
  it('counts the meters, in the singular for one', () => {
    expect(meteredDetail({ year: 2024, meterCount: 30, perDwelling: 1 })).toBe(
      'par logement en 2024, en moyenne sur 30 compteurs.',
    );
    expect(meteredDetail({ year: 2019, meterCount: 1, perDwelling: 1 })).toBe(
      'par logement en 2019, en moyenne sur 1 compteur.',
    );
  });
});
