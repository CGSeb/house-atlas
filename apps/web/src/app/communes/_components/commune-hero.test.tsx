import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  balma,
  pechbusqueCommune,
  stubCommuneApi,
} from '../../../../test/commune-fixtures';
import { resetFake } from '../../../../test/maplibre-fake';
import { pageProps } from '../../../../test/neighbourhood-fixtures';
import { CommuneContent } from './commune-content';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const mapLink = (): HTMLElement =>
  screen.getByRole('link', { name: 'Voir sur la carte' });

const zoomOf = (href: string): number =>
  Number(href.split('#')[1]?.split('/')[0]);

describe('the « Voir sur la carte » button of a commune page', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('opens the map framed on the whole outline of the commune, with the commune selected', async () => {
    stubCommuneApi({ commune: balma });
    render(await CommuneContent(pageProps('31044')));
    expect(mapLink()).toHaveProperty(
      'href',
      'http://localhost:3000/carte?commune=31044#12.83/0.01347/0.01347/0/50',
    );
    expect(mapLink().nextElementSibling?.textContent).toContain(
      'Copier le lien',
    );
  });

  it('keeps the zoom between 8 and 14 for a commune too wide for the neighbourhoods', async () => {
    stubCommuneApi({
      commune: balma,
      territory: {
        neighbourhoods: 1,
        buildings: 1,
        diagnoses: 1,
        outline: {
          viewBox: '0 0 1 1',
          zones: [
            {
              code: '310440101',
              name: 'Centre',
              path: 'M 0 0 L 60000 0 60000 60000 0 60000 Z',
            },
          ],
        },
      },
    });
    render(await CommuneContent(pageProps('31044')));
    const zoom = zoomOf(String(mapLink().getAttribute('href')));
    expect(zoom).toBeGreaterThanOrEqual(8);
    expect(zoom).toBeLessThan(10);
  });

  it('opens the map on France with the commune selected when the outlines do not answer', async () => {
    stubCommuneApi({
      commune: pechbusqueCommune,
      territory: new Response(null, { status: 502 }),
    });
    render(await CommuneContent(pageProps('31411')));
    expect(mapLink()).toHaveProperty(
      'href',
      'http://localhost:3000/carte?commune=31411',
    );
  });
});
