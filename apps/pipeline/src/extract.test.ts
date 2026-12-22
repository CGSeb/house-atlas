import { describe, expect, it } from 'vitest';
import { mergeTables, selectSources } from './extract.ts';
import type { Manifest } from './manifest.ts';

const table = (
  name: string,
  source: string,
  retrievedOn: string,
): Manifest['tables'][number] => ({
  table: name,
  source,
  origin: `https://example.org/${source}`,
  rows: 1,
  sha256: 'a'.repeat(64),
  retrievedOn,
});

describe('selectSources', () => {
  it('takes every source when none is named', () => {
    expect(selectSources([]).map(({ id }) => id)).toEqual([
      'iris',
      'ban',
      'parcels',
      'rnb',
      'bdnb',
      'rnic',
      'dpe',
      'dvf',
      'clay',
      'hazard-zoning',
      'gaspar',
      'noise',
      'bpe',
      'education',
      'tisseo',
      'rent-map',
      'arcep',
      'census',
      'filosofi',
    ]);
  });

  it('takes only the named sources, in extraction order', () => {
    expect(selectSources(['dvf', 'ban']).map(({ id }) => id)).toEqual([
      'ban',
      'dvf',
    ]);
  });

  it('refuses a source it does not know', () => {
    expect(() => selectSources(['ban', 'osm'])).toThrow('Unknown source osm');
  });
});

describe('mergeTables', () => {
  it('replaces the tables of the extracted sources and keeps the others with their date', () => {
    const kept = [
      table('address', 'ban', '2026-11-18'),
      table('iris_zone', 'iris', '2026-11-18'),
      table('building', 'rnb', '2026-11-18'),
      table('building_address', 'rnb', '2026-11-18'),
    ];
    const extracted = [table('building', 'rnb', '2026-11-20')];

    expect(mergeTables(kept, extracted)).toEqual([
      table('address', 'ban', '2026-11-18'),
      table('building', 'rnb', '2026-11-20'),
      table('iris_zone', 'iris', '2026-11-18'),
    ]);
  });

  it('sorts the tables by name so that two new sources add separate lines', () => {
    const merged = mergeTables(
      [table('parcel', 'parcels', '2026-11-18')],
      [table('amenity', 'bpe', '2026-11-20')],
    );

    expect(merged.map(({ table: name }) => name)).toEqual([
      'amenity',
      'parcel',
    ]);
  });
});
