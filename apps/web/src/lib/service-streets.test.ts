import { expect, it } from 'vitest';
import { legendsFit } from './drawing-legends';
import { distanceBand, streetRows, nearestFirst } from './service-streets';

it.each([
  [244, 0],
  [245, 1],
  [250, 1],
  [494, 1],
  [495, 2],
  [500, 2],
  [995, 2],
  [999, 2],
  [1000, 3],
] as const)('places %i metres in band %i', (metres, band) => {
  expect(distanceBand(metres)).toBe(band);
});

it('preserves the input order for ties, using exact metres before rounding', () => {
  const entries = [
    { metres: 249, id: 'a' },
    { metres: 248, id: 'b' },
    { metres: 248, id: 'c' },
  ];
  expect(nearestFirst(entries).map((entry) => entry.id)).toEqual([
    'b',
    'c',
    'a',
  ]);
});

it('fits five services in each band at 960 px', () => {
  const services = [100, 300, 600, 1200].flatMap((base) =>
    Array.from({ length: 5 }, (_, i) => ({
      metres: base + i,
      name: 'Boulangerie',
      value: base > 1000 ? '1,2 km' : base + ' m',
    })),
  );
  const rows = streetRows(services, false);
  expect(rows).toHaveLength(5);
  const legends = rows.flatMap((bands, row) =>
    bands.flatMap(({ start, width, items }) =>
      items.map((item, index) => {
        const point = {
          x:
            (129 + 942 * (start + (width * (index + 0.5)) / items.length)) /
            1200,
          y: row * 160 + 96,
        };
        return {
          ...item,
          id: String(item.metres),
          explanation: '',
          place: { ...point, edge: 'top' as const },
          phonePoint: point,
        };
      }),
    ),
  );
  expect(legends).toHaveLength(20);
  expect(legendsFit(legends, 960)).toBe(true);
});
