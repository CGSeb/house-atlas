import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emit, fake, resetFake } from '../../test/maplibre-fake';
import { FranceMap } from './france-map';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn<(href: string) => void>() }),
}));

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

const drawn = (rnbId: string, lon: number, energyLabel = 'D'): unknown => ({
  properties: { rnb_id: rnbId, energy_label: energyLabel },
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [lon, 43.6],
        [lon + 0.0001, 43.6],
        [lon, 43.6001],
      ],
    ],
  },
});

const address = (label: string) => ({
  id: '31044_0329_00014',
  label,
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.5,
  latitude: 43.6,
});

function stubBuildings(answer: (rnbId: string) => Response) {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockImplementation((url) =>
      Promise.resolve(
        typeof url === 'string' && url.startsWith('/buildings/')
          ? answer(url.replace('/buildings/', ''))
          : new Response(null, { status: 404 }),
      ),
    );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const SKIP_LINK = 'Parcourir les bâtiments visibles au clavier';

const names = (): string[] =>
  within(screen.getByRole('navigation', { name: 'Bâtiments visibles' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent);

describe('FranceMap keyboard list of buildings', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('names each building by its first full address, read only once the list is open', async () => {
    const fetchMock = stubBuildings((rnbId) =>
      Response.json({
        rnbId,
        energyLabel: 'D',
        constructionYear: 2000,
        height: 7.5,
        levelCount: 2,
        diagnosisDate: null,
        usage: null,
        addresses:
          rnbId === 'FLOREAL'
            ? [
                address('14 Rue Floréal, 31130 Balma'),
                address('12 Rue Floréal, 31130 Balma'),
              ]
            : [],
      }),
    );
    fake.features.push(drawn('FLOREAL', 1.5), drawn('SHED', 1.5005));
    render(<FranceMap />);
    emit('idle');
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('link', { name: SKIP_LINK }));
    expect(names()).toEqual([
      'Bâtiment FLOREAL, étiquette énergie D',
      'Bâtiment SHED, étiquette énergie D',
    ]);
    await waitFor(() => {
      expect(names()).toEqual([
        '14 Rue Floréal, 31130 Balma, étiquette énergie D',
        'Bâtiment SHED, étiquette énergie D',
      ]);
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('names each building by its identifier when the API fails', async () => {
    const fetchMock = stubBuildings(() => new Response(null, { status: 502 }));
    fake.features.push(drawn('FLOREAL', 1.5));
    render(<FranceMap />);
    emit('idle');
    fireEvent.click(screen.getByRole('link', { name: SKIP_LINK }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledOnce();
    });
    expect(names()).toEqual(['Bâtiment FLOREAL, étiquette énergie D']);
  });

  it('opens the list in the panel with the focus, and gives it back to the link on close', () => {
    stubBuildings(() => new Response(null, { status: 502 }));
    fake.features.push(drawn('FLOREAL', 1.5));
    render(<FranceMap />);
    emit('idle');
    const link = screen.getByRole('link', { name: SKIP_LINK });
    link.focus();
    fireEvent.click(link);
    const panel = screen.getByRole('complementary', {
      name: 'Panneau de la carte',
    });
    const list = within(panel).getByRole('navigation', {
      name: 'Bâtiments visibles',
    });
    expect(list.contains(document.activeElement)).toBe(true);
    expect(
      within(panel).queryByText('Vous regardez')?.closest('[hidden]'),
    ).not.toBeNull();
    fireEvent.click(
      within(list).getByRole('button', { name: 'Fermer la liste' }),
    );
    expect(
      screen.queryByRole('navigation', { name: 'Bâtiments visibles' }),
    ).toBeNull();
    expect(document.activeElement).toBe(link);
  });
});
