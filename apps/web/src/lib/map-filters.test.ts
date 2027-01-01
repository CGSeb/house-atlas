import { featureFilter } from '@maplibre/maplibre-gl-style-spec';
import { describe, expect, it } from 'vitest';
import {
  type MapFilters,
  NO_FILTER,
  isGroupFiltered,
  layerFilter,
  nextLabels,
  readFilters,
  toggleFilter,
  writeFilters,
} from './map-filters';

/** Evaluates the layer filter the way MapLibre does, on one building of the tiles. */
const keptBy =
  (filters: MapFilters) =>
  (properties: Record<string, string | number>): boolean =>
    featureFilter(layerFilter(filters), 'filter').filter(
      { zoom: 16 },
      { type: 'Polygon', properties },
    );

describe('map filters', () => {
  it('shows every building when the URL has no filter', () => {
    expect(readFilters('')).toEqual(NO_FILTER);
    expect(NO_FILTER.labels).toEqual([
      'A',
      'B',
      'C',
      'D',
      'E',
      'F',
      'G',
      'aucun',
    ]);
    expect(NO_FILTER.periods).toEqual([
      'avant-1949',
      '1949-1974',
      '1975-2000',
      '2001-2012',
      '2013-et-apres',
      'inconnue',
    ]);
  });

  it('reads the chosen values in their order and ignores unknown ones', () => {
    expect(readFilters('?dpe=G,A,Z&periode=inconnue')).toEqual({
      labels: ['A', 'G'],
      periods: ['inconnue'],
    });
    expect(readFilters('?dpe=').labels).toEqual([]);
  });

  it('writes only the filtered groups, readably, and keeps other parameters', () => {
    const filters = toggleFilter(NO_FILTER, 'labels', 'D');
    expect(writeFilters('?x=1', filters)).toBe('?x=1&dpe=A,B,C,E,F,G,aucun');
    expect(writeFilters('?dpe=A&periode=inconnue', NO_FILTER)).toBe('');
    expect(writeFilters('', { ...NO_FILTER, periods: [] })).toBe('?periode=');
  });

  it('switches a value off then on again, in the order of the options', () => {
    const without = toggleFilter(NO_FILTER, 'periods', 'avant-1949');
    expect(isGroupFiltered(without, 'periods')).toBe(true);
    expect(isGroupFiltered(without, 'labels')).toBe(false);
    expect(toggleFilter(without, 'periods', 'avant-1949')).toEqual(NO_FILTER);
  });

  it('isolates the clicked label when every label is selected, leaving the periods alone', () => {
    expect(nextLabels(NO_FILTER, 'D').labels).toEqual(['D']);
    expect(nextLabels(NO_FILTER, 'D').periods).toEqual(NO_FILTER.periods);
  });

  it('adds an inactive label to a partial selection, and removes an active one while another remains', () => {
    const isolated = nextLabels(NO_FILTER, 'D');
    expect(nextLabels(isolated, 'F').labels).toEqual(['D', 'F']);
    expect(nextLabels(nextLabels(isolated, 'F'), 'F').labels).toEqual(['D']);
  });

  it('reactivates every label when the sole selected one is clicked again', () => {
    expect(nextLabels({ ...NO_FILTER, labels: ['G'] }, 'G').labels).toEqual([
      ...NO_FILTER.labels,
    ]);
  });

  it('keeps an empty label selection until the first click, which selects only it', () => {
    expect(nextLabels({ ...NO_FILTER, labels: [] }, 'aucun').labels).toEqual([
      'aucun',
    ]);
  });

  it('keeps the drawn buildings by label, absent label included', () => {
    const drawn = keptBy({ ...NO_FILTER, labels: ['A', 'aucun'] });
    expect(drawn({ energy_label: 'A' })).toBe(true);
    expect(drawn({})).toBe(true);
    expect(drawn({ energy_label: 'D' })).toBe(false);
  });

  it('sorts each construction year into its period, and a missing year as unknown', () => {
    const drawn = keptBy({
      ...NO_FILTER,
      periods: ['avant-1949', '2013-et-apres', 'inconnue'],
    });
    expect(drawn({ construction_year: 1948 })).toBe(true);
    expect(drawn({ construction_year: 1949 })).toBe(false);
    expect(drawn({ construction_year: 2000 })).toBe(false);
    expect(drawn({ construction_year: 2012 })).toBe(false);
    expect(drawn({ construction_year: 2013 })).toBe(true);
    expect(drawn({ energy_label: 'B' })).toBe(true);
    expect(
      keptBy({ ...NO_FILTER, periods: ['1975-2000'] })({
        construction_year: 2000,
      }),
    ).toBe(true);
  });

  it('draws no building when a group has no value', () => {
    expect(keptBy({ ...NO_FILTER, labels: [] })({ energy_label: 'A' })).toBe(
      false,
    );
  });
});
