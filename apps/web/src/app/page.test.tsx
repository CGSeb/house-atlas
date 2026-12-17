import type { Territory } from '@house-atlas/shared';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TerritoryBlock } from './_components/territory-block';
import Home from './page';

const push = vi.hoisted(() => vi.fn<(href: string) => void>());

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

const TERRITORY: Territory = {
  neighbourhoods: 9,
  buildings: 7186,
  diagnoses: 4078,
  outline: {
    viewBox: '160300 -5405286 3340 1537',
    zones: [
      {
        code: '310440101',
        name: 'Centre',
        path: 'M 160300 -5405286 L 161000 -5405286 L 161000 -5404000 Z',
      },
      {
        code: '314110000',
        name: 'Pechbusque',
        path: 'M 162000 -5405286 L 163000 -5405286 L 163000 -5404000 Z',
      },
    ],
  },
};

const SUGGESTION = {
  id: '31044_1490_00014',
  label: '14 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.495622,
  latitude: 43.614343,
};

function answering(territory: Response | Error) {
  const fetchMock = vi.fn<typeof fetch>((input) => {
    if (!(input instanceof URL && input.pathname === '/territory')) {
      return Promise.resolve(Response.json({ suggestions: [SUGGESTION] }));
    }
    return territory instanceof Error
      ? Promise.reject(territory)
      : Promise.resolve(territory);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const territoryBlock = () =>
  screen.getByRole('region', { name: 'Explorer le territoire pilote' });

async function renderTerritory(): Promise<void> {
  render(await TerritoryBlock());
}

describe('the home page', () => {
  beforeEach(() => {
    answering(Response.json(TERRITORY));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    push.mockClear();
  });

  it('says what the site covers, then its promise and themes, then offers the search', () => {
    render(<Home />);

    const hero = screen.getByRole('region', {
      name: "Tout ce que les données publiques disent d'une adresse",
    });
    const texts = [
      'Pilote : Balma et Pechbusque (Haute-Garonne)',
      "Tout ce que les données publiques disent d'une adresse",
      'Énergie, bâtiment, risques, services et prix du quartier, avec la source de chaque information.',
    ].map((text) => within(hero).getByText(text));
    const search = within(hero).getByRole('searchbox', {
      name: 'Rechercher une adresse',
    });
    const order = [...texts, search].map((element) =>
      [...hero.querySelectorAll('*')].indexOf(element),
    );
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      "Tout ce que les données publiques disent d'une adresse",
    );
  });

  it('keeps the search out of the header', () => {
    render(<Home />);

    const header = screen.getByRole('banner');
    expect(within(header).queryByRole('searchbox')).toBeNull();
    expect(
      within(header).queryByRole('button', { name: 'Rechercher une adresse' }),
    ).toBeNull();
    expect(screen.getAllByRole('searchbox')).toHaveLength(1);
    expect(
      within(header).getByRole('link', { name: 'Carte' }).getAttribute('href'),
    ).toBe('/carte');
  });

  it('opens the sheet of the address chosen in the search', async () => {
    render(<Home />);

    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: '14 rue floréal' },
    });
    fireEvent.click(
      await screen.findByRole('button', { name: SUGGESTION.label }),
    );

    expect(push).toHaveBeenCalledWith('/habitations/31044_1490_00014');
  });

  it('presents the four parts of a sheet, then the pilot territory while its figures load', () => {
    render(<Home />);

    const overview = screen.getByRole('region', {
      name: 'Ce que contient une fiche',
    });
    expect(
      within(overview)
        .getAllByRole('heading', { level: 2 })
        .map(({ textContent }) => textContent),
    ).toEqual(['Énergie', 'Bâtiment', 'Risques', 'Prix et loyers']);
    expect(
      overview.compareDocumentPosition(territoryBlock()) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(within(territoryBlock()).getByRole('status').textContent).toBe(
      'Chargement des chiffres du territoire…',
    );
    expect(
      within(territoryBlock()).getByRole('link', { name: 'Ouvrir la carte' }),
    ).toBeDefined();
  });

  it('ends with the site footer, which leads to the sources and no longer lists them', () => {
    render(<Home />);

    const footer = screen.getByRole('contentinfo');
    expect(
      screen.getByRole('main').compareDocumentPosition(footer) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(footer.textContent).toBe(
      'House Atlas · Sources des données · Le site ne montre aucune vente individuelle.',
    );
    expect(
      within(footer)
        .getByRole('link', { name: 'Sources des données' })
        .getAttribute('href'),
    ).toBe('/sources');
    expect(footer.textContent).not.toContain('Données publiques');
  });
});

describe('the pilot territory of the home page', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('counts the neighbourhoods, buildings and DPE of the territory read from the API', async () => {
    const fetchMock = answering(Response.json(TERRITORY));

    await renderTerritory();

    const [url] = fetchMock.mock.calls[0] ?? [];
    expect(url).toHaveProperty('pathname', '/territory');
    expect(territoryBlock().textContent).toContain(
      '9 quartiers, 7 186 bâtiments et 4 078 DPE',
    );
    expect(
      within(territoryBlock()).getByRole('img', {
        name: 'Plan du territoire pilote',
      }),
    ).toBeDefined();
    expect(
      within(territoryBlock())
        .getByRole('link', { name: 'Ouvrir la carte' })
        .getAttribute('href'),
    ).toBe('/carte');
  });

  it('counts a single neighbourhood and building in the singular', async () => {
    answering(
      Response.json({
        neighbourhoods: 1,
        buildings: 1,
        diagnoses: 0,
        outline: null,
      }),
    );

    await renderTerritory();

    expect(territoryBlock().textContent).toContain(
      '1 quartier, 1 bâtiment et 0 DPE',
    );
    expect(within(territoryBlock()).queryByRole('img')).toBeNull();
  });

  it.each([
    ['the API does not answer', new Error('offline')],
    ['the API fails', new Response(null, { status: 500 })],
    ['the API answers an unexpected shape', Response.json({ buildings: '7' })],
  ])(
    'says the figures are unavailable when %s, and still leads to the map',
    async (_, response) => {
      answering(response);

      await renderTerritory();

      expect(territoryBlock().textContent).toContain(
        'Les chiffres du territoire pilote sont indisponibles pour le moment.',
      );
      expect(
        within(territoryBlock()).getByRole('link', { name: 'Ouvrir la carte' }),
      ).toBeDefined();
    },
  );
});
