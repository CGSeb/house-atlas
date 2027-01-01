import { describe, expect, it } from 'vitest';
import { answerOutside } from './local-network.ts';

describe('answerOutside', () => {
  it('replaces the IGN style with the offline base map', () => {
    expect(
      answerOutside(
        'https://data.geopf.fr/annexes/ressources/vectorTiles/styles/PLAN.IGN/standard.json',
      ),
    ).toBe('offline-style');
  });

  it('refuses the other IGN requests', () => {
    expect(
      answerOutside(
        'https://data.geopf.fr/tms/1.0.0/PLAN.IGN/14/8240/5974.pbf',
      ),
    ).toBe('refuse');
    expect(answerOutside('https://data.geopf.fr/annexes/sprite.png')).toBe(
      'refuse',
    );
  });

  it('refuses any other site, even for a JSON file', () => {
    expect(answerOutside('https://example.org/style.json')).toBe('refuse');
    expect(answerOutside('https://data.geopf.fr.example.org/a.json')).toBe(
      'refuse',
    );
  });
});
