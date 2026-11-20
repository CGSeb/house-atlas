import { describe, expect, it } from 'vitest';
import { boundingBox } from './clay.ts';

const line = (geometry: unknown): string =>
  JSON.stringify({ code: 'x', geojson: JSON.stringify(geometry) });

describe('boundingBox', () => {
  it('spans every IRIS outline, latitude first as WFS 2.0 asks for EPSG:4326', () => {
    const box = boundingBox([
      line({
        type: 'Polygon',
        coordinates: [
          [
            [1.4, 43.5],
            [1.5, 43.5],
            [1.5, 43.6],
            [1.4, 43.5],
          ],
        ],
      }),
      line({
        type: 'MultiPolygon',
        coordinates: [
          [
            [
              [1.45, 43.55],
              [1.55, 43.62],
              [1.5, 43.58],
              [1.45, 43.55],
            ],
          ],
        ],
      }),
    ]);
    expect(box).toBe('43.5,1.4,43.62,1.55,urn:ogc:def:crs:EPSG::4326');
  });
});
