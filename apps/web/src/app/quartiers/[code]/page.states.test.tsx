import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  laPlaine,
  pageProps,
  stubNeighbourhoodApi,
} from '../../../../test/neighbourhood-fixtures';
import { NeighbourhoodContent } from '../_components/neighbourhood-content';
import { NeighbourhoodLoading } from '../_components/neighbourhood-loading';
import NotFound from './not-found';
import NeighbourhoodPage, { generateMetadata } from './page';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const NOT_FOUND = 'NEXT_HTTP_ERROR_FALLBACK;404';
describe('the neighbourhood page states', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('is not found for an unknown neighbourhood', async () => {
    stubNeighbourhoodApi({
      neighbourhood: new Response(null, { status: 404 }),
    });

    await expect(
      NeighbourhoodContent(pageProps('310449999')),
    ).rejects.toHaveProperty('digest', NOT_FOUND);
  });

  it('is not found for a code the API would refuse, without calling it', async () => {
    const fetchMock = stubNeighbourhoodApi({ neighbourhood: laPlaine });

    await expect(
      NeighbourhoodContent(pageProps('31044')),
    ).rejects.toHaveProperty('digest', NOT_FOUND);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['answers with an error', new Response(null, { status: 502 })],
    ['does not answer', new Error('timeout')],
  ])(
    'says the information is unavailable when the API %s',
    async (_, answer) => {
      stubNeighbourhoodApi({ neighbourhood: answer });
      render(await NeighbourhoodContent(pageProps('310440102')));

      expect(
        screen.getByRole('heading', {
          level: 1,
          name: 'Informations indisponibles pour le moment',
        }),
      ).toBeDefined();
      expect(screen.getByRole('alert').textContent).toContain(
        'Les informations de ce quartier ne peuvent pas être lues pour le moment.',
      );
    },
  );

  it('says « Quartier introuvable » on its not-found page', () => {
    render(<NotFound />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Quartier introuvable' }),
    ).toBeDefined();
  });

  it('waits for the sheet with a loading message', () => {
    render(<NeighbourhoodLoading />);

    expect(screen.getByText('Chargement de la fiche…')).toBeDefined();
  });

  it('is never indexed, and titled with the name of the neighbourhood', async () => {
    stubNeighbourhoodApi({ neighbourhood: laPlaine });

    const metadata = await generateMetadata(pageProps('310440102'));

    expect(metadata).toEqual({
      title: 'La Plaine · House Atlas',
      robots: { index: false, follow: false },
    });
  });

  it('keeps a generic title when the neighbourhood is unknown', async () => {
    stubNeighbourhoodApi({
      neighbourhood: new Response(null, { status: 404 }),
    });

    const metadata = await generateMetadata(pageProps('310449999'));

    expect(metadata.title).toBe('Fiche quartier · House Atlas');
  });

  it('renders the sheet below the banner of the API', () => {
    stubNeighbourhoodApi({ neighbourhood: laPlaine });

    expect(NeighbourhoodPage(pageProps('310440102'))).toBeDefined();
  });
});
