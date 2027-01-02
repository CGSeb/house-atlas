import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { stubIntersectionObserver } from '../../../../test/intersection-fake';
import { emit, fake, resetFake } from '../../../../test/maplibre-fake';
import {
  type Answers,
  laPlaine,
  pageProps,
  stubNeighbourhoodApi,
} from '../../../../test/neighbourhood-fixtures';
import { NeighbourhoodContent } from './neighbourhood-content';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const IGN_PLAN =
  'https://data.geopf.fr/annexes/ressources/vectorTiles/styles/PLAN.IGN/standard.json';

const LA_PLAINE_BOUNDS = [
  [expect.closeTo(0.007636, 6), expect.closeTo(-0.001347, 6)],
  [expect.closeTo(0.019314, 6), expect.closeTo(0.010331, 6)],
];

async function showSheet(answers: Answers): Promise<void> {
  stubNeighbourhoodApi(answers);
  render(await NeighbourhoodContent(pageProps('310440102')));
}

function waitForMap(count = 1): Promise<void> {
  return vi.waitFor(() => {
    expect(fake.options).toHaveLength(count);
  });
}

describe('the small map of the neighbourhood page', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('lays the outline of La Plaine on the IGN plan, still and framed on the neighbourhood', async () => {
    const spy = stubIntersectionObserver();
    await showSheet({ neighbourhood: laPlaine });
    spy.intersect();
    await waitForMap();

    expect(fake.options).toEqual([
      expect.objectContaining({ style: IGN_PLAN, interactive: false }),
    ]);
    expect(fake.options[0]).not.toHaveProperty('pitch');
    expect(fake.options[0]).toMatchObject({ bounds: LA_PLAINE_BOUNDS });
    expect(
      screen.getByRole('img', { name: 'Contour du quartier La Plaine' }),
    ).toBeDefined();
  });

  it('frames the neighbourhood again when the small map is resized', async () => {
    const spy = stubIntersectionObserver();
    await showSheet({ neighbourhood: laPlaine });
    spy.intersect();
    await waitForMap();

    emit('resize');

    expect(fake.fits).toEqual([
      { bounds: LA_PLAINE_BOUNDS, options: { animate: false } },
    ]);
  });

  it('keeps the outline alone when the small map cannot be created', async () => {
    fake.creationError = new Error('Failed to initialize WebGL');
    const spy = stubIntersectionObserver();
    await showSheet({ neighbourhood: laPlaine });
    spy.intersect();
    await vi.waitFor(() => {
      expect(fake.attempts).toBe(1);
    });

    expect(fake.options).toEqual([]);
    expect(
      screen.getByRole('img', { name: 'Contour du quartier La Plaine' }),
    ).toBeDefined();
    expect(
      screen.getByRole('heading', { level: 1, name: 'La Plaine' }),
    ).toBeDefined();
  });

  it('draws no small map when the outlines do not answer', async () => {
    await showSheet({
      neighbourhood: laPlaine,
      territory: new Response(null, { status: 502 }),
    });

    expect(fake.options).toEqual([]);
    expect(screen.queryByRole('img', { name: /^Contour/ })).toBeNull();
    expect(screen.queryByText(/Les autres quartiers de Balma/)).toBeNull();
  });

  it('loads no basemap while the small map is off screen, outline and place reserved', async () => {
    stubIntersectionObserver();
    await showSheet({ neighbourhood: laPlaine });
    await vi.waitFor(() => {
      expect(fake.attempts).toBe(0);
    });

    expect(fake.options).toEqual([]);
    expect(
      screen.getByRole('img', { name: 'Contour du quartier La Plaine' }),
    ).toBeDefined();
  });

  it('starts the basemap at the first intersection and keeps it when it leaves again', async () => {
    const spy = stubIntersectionObserver();
    await showSheet({ neighbourhood: laPlaine });
    expect(fake.options).toEqual([]);

    spy.intersect();
    await waitForMap();
    spy.intersect();
    await vi.waitFor(() => {
      expect(fake.options).toHaveLength(1);
    });

    expect(fake.options).toHaveLength(1);
  });
});
