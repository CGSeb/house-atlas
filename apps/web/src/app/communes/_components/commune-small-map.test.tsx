import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  balma,
  type CommuneAnswers,
  pechbusqueCommune,
  pechbusqueCommunePrices,
  pechbusqueCommuneRents,
  stubCommuneApi,
} from '../../../../test/commune-fixtures';
import { stubIntersectionObserver } from '../../../../test/intersection-fake';
import {
  emit,
  fake,
  resetFake,
  greenIgnPlan,
} from '../../../../test/maplibre-fake';
import { pageProps } from '../../../../test/neighbourhood-fixtures';
import { CommuneContent } from './commune-content';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const IGN_PLAN =
  'https://data.geopf.fr/annexes/ressources/vectorTiles/styles/PLAN.IGN/standard.json';

const BALMA_BOUNDS = [
  [expect.closeTo(-0.004042, 6), expect.closeTo(-0.004042, 6)],
  [expect.closeTo(0.030992, 6), expect.closeTo(0.030992, 6)],
];

async function showPage(code: string, answers: CommuneAnswers) {
  stubCommuneApi(answers);
  render(await CommuneContent(pageProps(code)));
}

function waitForMap(count = 1): Promise<void> {
  return vi.waitFor(() => {
    expect(fake.options).toHaveLength(count);
  });
}

const smallMap = (name: string) =>
  screen.getByRole('img', { name: `Contour de la commune ${name}` });

describe('the small map of the commune page', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('lays the outline of Balma on the IGN plan, still and framed on the whole commune', async () => {
    const spy = stubIntersectionObserver();
    await showPage('31044', { commune: balma });
    spy.intersect();
    await waitForMap();

    expect(fake.options).toEqual([
      expect.objectContaining({ style: IGN_PLAN, interactive: false }),
    ]);
    expect(fake.options[0]).not.toHaveProperty('pitch');
    expect(fake.options[0]).toMatchObject({ bounds: BALMA_BOUNDS });
    expect(smallMap('Balma').getAttribute('viewBox')).toBe(
      '-450 -3450 3900 3900',
    );
  });

  it('paints the IGN plan on green ground, so a missing tile shows the ground', async () => {
    const spy = stubIntersectionObserver();
    await showPage('31044', { commune: balma });
    spy.intersect();
    await vi.waitFor(() => {
      expect(fake.drawnStyles).toHaveLength(1);
    });

    expect(fake.drawnStyles).toEqual(greenIgnPlan());
  });

  it('frames the commune again when the small map is resized', async () => {
    const spy = stubIntersectionObserver();
    await showPage('31044', { commune: balma });
    spy.intersect();
    await waitForMap();

    emit('resize');

    expect(fake.fits).toEqual([
      { bounds: BALMA_BOUNDS, options: { animate: false } },
    ]);
  });

  it('frames Pechbusque on its single neighbourhood', async () => {
    await showPage('31411', {
      commune: pechbusqueCommune,
      prices: pechbusqueCommunePrices,
      rents: pechbusqueCommuneRents,
    });

    expect(smallMap('Pechbusque').getAttribute('viewBox')).toBe(
      '1850 -3150 1300 1300',
    );
  });

  it('keeps the outlines when the IGN plan cannot be drawn', async () => {
    fake.creationError = new Error('Failed to initialize WebGL');
    const spy = stubIntersectionObserver();
    await showPage('31044', { commune: balma });
    spy.intersect();
    await vi.waitFor(() => {
      expect(fake.attempts).toBe(1);
    });

    expect(fake.options).toEqual([]);
    expect(
      smallMap('Balma').querySelector('[data-commune="31044"]'),
    ).not.toBeNull();
  });

  it('draws no small map when the outlines do not answer', async () => {
    await showPage('31044', {
      commune: balma,
      territory: new Response(null, { status: 502 }),
    });

    expect(fake.options).toEqual([]);
    expect(screen.queryByRole('img', { name: /^Contour/ })).toBeNull();
  });

  it('loads no basemap while the small map is off screen, outlines and place reserved', async () => {
    stubIntersectionObserver();
    await showPage('31044', { commune: balma });
    await vi.waitFor(() => {
      expect(fake.attempts).toBe(0);
    });

    expect(fake.options).toEqual([]);
    expect(smallMap('Balma').getAttribute('viewBox')).toBe(
      '-450 -3450 3900 3900',
    );
  });

  it('starts the basemap at the first intersection and keeps it when it leaves again', async () => {
    const spy = stubIntersectionObserver();
    await showPage('31044', { commune: balma });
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
