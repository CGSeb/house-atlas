import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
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

describe('the small map of the neighbourhood page', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('lays the outline of La Plaine on the IGN plan, still and framed on the neighbourhood', async () => {
    await showSheet({ neighbourhood: laPlaine });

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
    await showSheet({ neighbourhood: laPlaine });

    emit('resize');

    expect(fake.fits).toEqual([
      { bounds: LA_PLAINE_BOUNDS, options: { animate: false } },
    ]);
  });

  it('keeps the outline alone when the small map cannot be created', async () => {
    fake.creationError = new Error('Failed to initialize WebGL');

    await showSheet({ neighbourhood: laPlaine });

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
    expect(
      screen.getByText(
        'Les autres quartiers de Balma sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
  });
});
