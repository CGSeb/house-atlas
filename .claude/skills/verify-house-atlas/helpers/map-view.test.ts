import { describe, expect, it } from 'vitest';
import { pagePoint, parseMapView } from './map-view.ts';

const box = { x: 0, y: 100, width: 1000, height: 600 };
const view = { zoom: 16, lat: 43.6, lon: 1.5 };

describe('parseMapView', () => {
  it('reads the position of the URL', () => {
    expect(parseMapView('http://x/#16/43.6/1.5')).toEqual(view);
  });

  it('refuses a page without position', () => {
    expect(() => parseMapView('http://x/')).toThrow('no map position');
  });

  it('refuses a rotated map', () => {
    expect(() => parseMapView('http://x/#16/43.6/1.5/30')).toThrow('rotated');
  });
});

describe('pagePoint', () => {
  it('puts the map center in the middle of the box', () => {
    expect(pagePoint(view, box, view)).toEqual({ x: 500, y: 400 });
  });

  it('refuses a point outside the visible map', () => {
    expect(() => pagePoint(view, box, { lon: 1.6, lat: 43.6 })).toThrow(
      'outside the visible map',
    );
  });

  it('moves east to the right and north upwards', () => {
    const point = pagePoint(view, box, { lon: 1.501, lat: 43.601 });
    expect(point.x).toBeCloseTo(500 + 512 * 2 ** 16 * (0.001 / 360), 5);
    expect(point.y).toBeLessThan(400);
  });
});
