import type { Territory } from '@house-atlas/shared';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { laPlaine } from '../../test/neighbourhood-fixtures';
import { NeighbourhoodHero } from './neighbourhood-hero';

const EARTH_RADIUS = 6378137;
const SMALLEST_MAP_PIXELS = 320;
const WEST = 1.48;
const EAST = 1.5;
const SOUTH = 43.6;
const NORTH = 43.62;

const toX = (longitude: number): number =>
  (EARTH_RADIUS * longitude * Math.PI) / 180;

const toY = (latitude: number): number =>
  EARTH_RADIUS * Math.log(Math.tan(Math.PI / 4 + (latitude * Math.PI) / 360));

const corner = (longitude: number, latitude: number): string =>
  `${toX(longitude)} ${-toY(latitude)}`;

const territory: Territory = {
  neighbourhoods: 2,
  buildings: 0,
  diagnoses: 0,
  outline: {
    viewBox: '0 0 1 1',
    zones: [
      {
        code: '310440101',
        name: 'Centre',
        path: `M ${corner(1.5, 43.6)} L ${corner(1.52, 43.6)} ${corner(1.52, 43.62)} Z`,
      },
      {
        code: '310440102',
        name: 'La Plaine',
        path: `M ${corner(WEST, SOUTH)} L ${corner(EAST, SOUTH)} ${corner(EAST, NORTH)} ${corner(WEST, NORTH)} Z`,
      },
    ],
  },
};

function mapLink(): URL {
  const link = screen.getByRole('link', { name: 'Voir sur la carte' });
  return new URL(link.getAttribute('href') ?? '', 'http://localhost');
}

function viewOf(hash: string) {
  const [zoom, latitude, longitude] = hash.slice(1).split('/').map(Number);
  if (zoom === undefined || latitude === undefined || longitude === undefined) {
    throw new Error(`No map position in ${hash}`);
  }
  const metresPerPixel = (2 * Math.PI * EARTH_RADIUS) / (512 * 2 ** zoom);
  const half = (SMALLEST_MAP_PIXELS / 2) * metresPerPixel;
  return {
    zoom,
    metresPerPixel,
    west: toX(longitude) - half,
    east: toX(longitude) + half,
    south: toY(latitude) - half,
    north: toY(latitude) + half,
  };
}

describe('the map link of the neighbourhood hero', () => {
  afterEach(cleanup);

  it('opens the map with the neighbourhood selected and its whole outline framed', () => {
    render(
      <NeighbourhoodHero
        neighbourhood={laPlaine}
        prices={{ status: 'loading' }}
        rents={{ status: 'loading' }}
        territory={territory}
      />,
    );

    const url = mapLink();
    expect(url.pathname).toBe('/carte');
    expect(url.search).toBe('?quartier=310440102');
    expect(screen.getByRole('link', { name: 'Balma' }).className).toBe(
      'text-foreground underline',
    );
    expect(url.hash).toMatch(
      /^#\d+(\.\d+)?\/-?\d+(\.\d+)?\/-?\d+(\.\d+)?\/0\/50$/,
    );
    const view = viewOf(url.hash);
    expect(view.zoom).toBeGreaterThanOrEqual(10);
    expect(view.zoom).toBeLessThan(14);
    expect(view.west).toBeLessThanOrEqual(toX(WEST));
    expect(view.east).toBeGreaterThanOrEqual(toX(EAST));
    expect(view.south).toBeLessThanOrEqual(toY(SOUTH));
    expect(view.north).toBeGreaterThanOrEqual(toY(NORTH));
    const zonePixels =
      Math.max(toX(EAST) - toX(WEST), toY(NORTH) - toY(SOUTH)) /
      view.metresPerPixel;
    expect(zonePixels).toBeGreaterThan(SMALLEST_MAP_PIXELS / 2);
  });

  it('still selects the neighbourhood when its outline is unavailable', () => {
    render(
      <NeighbourhoodHero
        neighbourhood={laPlaine}
        prices={{ status: 'loading' }}
        rents={{ status: 'loading' }}
        territory={null}
      />,
    );

    const url = mapLink();
    expect(`${url.pathname}${url.search}${url.hash}`).toBe(
      '/carte?quartier=310440102',
    );
  });
});
