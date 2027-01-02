import type { Territory } from '@house-atlas/shared';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TerritoryBlock } from './territory-block';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn<(href: string) => void>() }),
}));

const TERRITORY: Territory = {
  neighbourhoods: 9,
  buildings: 7186,
  diagnoses: 4108,
  outline: null,
};

function answering(territory: Response | Error) {
  const fetchMock = vi.fn<typeof fetch>(() =>
    territory instanceof Error
      ? Promise.reject(territory)
      : Promise.resolve(territory),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function showBlock(territory: Response | Error) {
  const fetchMock = answering(territory);
  render(await TerritoryBlock());
  return fetchMock;
}

const mapLink = () => screen.getByRole('link', { name: 'Ouvrir la carte' });

describe('the white band of the home page', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('gives the themes, the figures of the territory read from the API, and leads to the map', async () => {
    const fetchMock = await showBlock(Response.json(TERRITORY));

    const [url] = fetchMock.mock.calls[0] ?? [];
    expect(url).toHaveProperty('pathname', '/territory');
    expect(
      screen.getByText(
        'Énergie, bâtiment, risques, services et prix du quartier, avec la source de chaque information.',
      ),
    ).toBeDefined();
    expect(
      screen.getByText('9 quartiers, 7 186 bâtiments et 4 108 DPE'),
    ).toBeDefined();
    expect(mapLink().getAttribute('href')).toBe('/carte');
    expect(mapLink().className).toContain('bg-surface-raised text-foreground');
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('counts a single neighbourhood and building in the singular', async () => {
    await showBlock(
      Response.json({ ...TERRITORY, neighbourhoods: 1, buildings: 1 }),
    );

    expect(
      screen.getByText('1 quartier, 1 bâtiment et 4 108 DPE'),
    ).toBeDefined();
  });

  it.each([
    ['the API does not answer', new Error('offline')],
    ['the API fails', new Response(null, { status: 500 })],
    ['the API answers an unexpected shape', Response.json({ buildings: '7' })],
  ])(
    'says the figures are unavailable when %s, and still leads to the map',
    async (_, response) => {
      await showBlock(response);

      expect(
        screen.getByText(
          'Les chiffres du territoire pilote sont indisponibles pour le moment.',
        ),
      ).toBeDefined();
      expect(screen.queryByText(/\d quartiers?,/)).toBeNull();
      expect(mapLink()).toBeDefined();
    },
  );
});
