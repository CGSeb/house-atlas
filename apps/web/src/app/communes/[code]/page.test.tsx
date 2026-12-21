import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  balma,
  type CommuneAnswers,
  pechbusqueCommune,
  pechbusqueCommunePrices,
  pechbusqueCommuneRents,
  stubCommuneApi,
} from '../../../../test/commune-fixtures';
import { resetFake } from '../../../../test/maplibre-fake';
import { pageProps, pathOf } from '../../../../test/neighbourhood-fixtures';
import { CommuneContent } from '../_components/commune-content';
import { CommuneLoading } from '../_components/commune-loading';
import NotFound from './not-found';
import CommunePage, { generateMetadata } from './page';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const NOT_FOUND = 'NEXT_HTTP_ERROR_FALLBACK;404';

const failing = () => new Response(null, { status: 502 });

async function showPage(code: string, answers: CommuneAnswers): Promise<void> {
  stubCommuneApi(answers);
  render(await CommuneContent(pageProps(code)));
}

const figure = (label: string): string =>
  (screen.getByText(label).parentElement?.textContent ?? '').replace(
    /\s/g,
    ' ',
  );

const neighbourhoodsBlock = () =>
  screen.getByRole('region', { name: 'Quartiers de Balma' });

describe('the commune page', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('reads the commune, its prices, its rents and the territory from the API', async () => {
    const fetchMock = stubCommuneApi({ commune: balma });

    render(await CommuneContent(pageProps('31044')));

    expect(
      fetchMock.mock.calls.map(([input]) => pathOf(input)).toSorted(),
    ).toEqual([
      '/communes/31044',
      '/communes/31044/prices',
      '/communes/31044/rents',
      '/territory',
    ]);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Balma' }),
    ).toBeDefined();
  });

  it('heads Balma with its code, its 8 neighbourhoods and its figures', async () => {
    await showPage('31044', { commune: balma });

    expect(
      screen.getByText('Commune · code Insee 31044 · 8 quartiers'),
    ).toBeDefined();
    expect(figure('Maisons, prix médian')).toBe(
      'Maisons, prix médian3 980€/m²sur 312 ventes',
    );
    expect(figure('Appartements, prix médian')).toBe(
      'Appartements, prix médian3 450€/m²sur 1 210 ventes',
    );
    expect(figure('Loyer maison')).toBe(
      'Loyer maison14,9€/m²charges comprises',
    );
    expect(figure('Bâtiments')).toBe('Bâtiments6 315selon le RNB');
    expect(
      screen.getByRole('button', { name: 'Copier le lien' }),
    ).toBeDefined();
    expect(
      screen.queryByRole('link', { name: 'Voir la fiche du quartier' }),
    ).toBeNull();
    expect(
      screen.getByRole('img', { name: 'Contour de la commune Balma' }),
    ).toBeDefined();
  });

  it('says « 1 quartier » for a commune split into one neighbourhood', async () => {
    const [centre] = balma.neighbourhoods;
    await showPage('31044', {
      commune: {
        ...balma,
        neighbourhoods: centre === undefined ? [] : [centre],
      },
    });

    expect(
      screen.getByText('Commune · code Insee 31044 · 1 quartier'),
    ).toBeDefined();
    expect(within(neighbourhoodsBlock()).getAllByRole('listitem')).toHaveLength(
      1,
    );
  });

  it('says that Pechbusque is not split and links its neighbourhood sheet, with no list of neighbourhoods', async () => {
    await showPage('31411', {
      commune: pechbusqueCommune,
      prices: pechbusqueCommunePrices,
      rents: pechbusqueCommuneRents,
    });

    expect(
      screen.getByText(
        'Pechbusque n’est pas découpée en quartiers : sa fiche de quartier porte sur toute la commune.',
      ),
    ).toBeDefined();
    expect(screen.queryByText(/code Insee/)).toBeNull();
    const link = screen.getByRole('link', {
      name: 'Voir la fiche du quartier',
    });
    expect(link.getAttribute('href')).toBe('/quartiers/314110000');
    expect(link.nextElementSibling?.textContent).toContain('Copier le lien');
    expect(screen.queryByRole('region', { name: /^Quartiers de/ })).toBeNull();
    expect(
      screen.getByRole('region', { name: 'Logements de la commune' })
        .textContent,
    ).toContain('Le recensement ne donne pas les logements de cette commune.');
  });

  it('says « Données insuffisantes » and « Aucune estimation » in the tiles', async () => {
    await showPage('31411', {
      commune: pechbusqueCommune,
      prices: pechbusqueCommunePrices,
      rents: {
        ...pechbusqueCommuneRents,
        propertyTypes: pechbusqueCommuneRents.propertyTypes.map((type) => ({
          ...type,
          estimate: null,
        })),
      },
    });

    expect(figure('Appartements, prix médian')).toBe(
      'Appartements, prix médian–Données insuffisantes',
    );
    expect(figure('Loyer maison')).toBe('Loyer maison–Aucune estimation');
  });

  it('says that Insee does not publish the living standard of the commune, keeping only the France reference', async () => {
    await showPage('31044', {
      commune: {
        ...balma,
        livingStandard: { ...balma.livingStandard, median: null },
      },
    });

    const standard = screen.getByRole('region', { name: 'Niveau de vie' });
    expect(standard.textContent).toContain(
      'L’Insee ne publie pas le niveau de vie de cette commune, par exemple parce que trop peu de ménages y vivent.',
    );
    expect(figure('France métropolitaine')).toBe(
      'France métropolitaine23 080€ par anMédiane nationale.',
    );
  });

  it('orders the blocks: prices, then rents and energy, then the housing, the living standard, then the neighbourhoods', async () => {
    await showPage('31044', { commune: balma });

    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .map(({ textContent }) => textContent),
    ).toEqual([
      'Prix de vente',
      'Loyers de la commune : Balma',
      'Énergie des logements',
      'Logements de la commune',
      'Niveau de vie',
      'Quartiers de Balma',
    ]);
  });
});

describe('the commune page states', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('is not found for an unknown commune', async () => {
    stubCommuneApi({ commune: new Response(null, { status: 404 }) });

    await expect(CommuneContent(pageProps('31999'))).rejects.toHaveProperty(
      'digest',
      NOT_FOUND,
    );
  });

  it.each(['3104', '310440102', '2a044', 'balma'])(
    'is not found for the malformed code %s, without calling the API',
    async (code) => {
      const fetchMock = stubCommuneApi({ commune: balma });

      await expect(CommuneContent(pageProps(code))).rejects.toHaveProperty(
        'digest',
        NOT_FOUND,
      );
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['answers with an error', failing()],
    ['does not answer', new Error('timeout')],
  ])(
    'says the information is unavailable when the API %s',
    async (_, answer) => {
      await showPage('31044', { commune: answer });

      expect(
        screen.getByRole('heading', {
          level: 1,
          name: 'Informations indisponibles pour le moment',
        }),
      ).toBeDefined();
      expect(screen.getByRole('alert').textContent).toContain(
        'Les informations de cette commune ne peuvent pas être lues pour le moment.',
      );
      expect(
        screen.getByRole('link', { name: 'Revenir à la carte' }),
      ).toHaveProperty('href', 'http://localhost:3000/carte');
    },
  );

  it('says « Commune introuvable » on its not-found page, and how to open it', () => {
    render(<NotFound />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Commune introuvable' }),
    ).toBeDefined();
    expect(
      screen.getByText(
        'Cette commune n’est pas dans le territoire chargé. Ouvrez-la depuis la fiche d’un de ses quartiers.',
      ),
    ).toBeDefined();
  });

  it('waits for the page with a loading message', () => {
    render(<CommuneLoading />);

    expect(screen.getByText('Chargement de la fiche…')).toBeDefined();
  });

  it('is never indexed, and titled with the name of the commune', async () => {
    stubCommuneApi({ commune: balma });

    const metadata = await generateMetadata(pageProps('31044'));

    expect(metadata).toEqual({
      title: 'Balma · House Atlas',
      robots: { index: false, follow: false },
    });
  });

  it('keeps a generic title when the commune is unknown', async () => {
    stubCommuneApi({ commune: new Response(null, { status: 404 }) });

    const metadata = await generateMetadata(pageProps('31999'));

    expect(metadata).toEqual({
      title: 'Fiche commune · House Atlas',
      robots: { index: false, follow: false },
    });
  });

  it('renders the page below the banner of the API', () => {
    stubCommuneApi({ commune: balma });

    expect(CommunePage(pageProps('31044'))).toBeDefined();
  });
});
