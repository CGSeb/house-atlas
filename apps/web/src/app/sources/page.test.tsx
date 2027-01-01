import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SourcesPage, { metadata } from './page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn<(href: string) => void>() }),
}));

const NAMES = [
  'Plan IGN',
  'Base Adresse Nationale',
  'Référentiel national des bâtiments',
  'Base de données nationale des bâtiments (BDNB)',
  'Diagnostics de performance énergétique (DPE)',
  'Demandes de valeurs foncières géolocalisées (DVF)',
  'Carte des loyers',
  "Registre national d'immatriculation des copropriétés",
  'Géorisques',
  'Cartes de bruit stratégiques',
  'Contours IRIS',
  'Recensement de la population',
  'Revenus des ménages (Filosofi)',
  'Base permanente des équipements',
  "Annuaire de l'éducation",
  'Ma connexion internet',
  'Cadastre',
  'Réseau Tisséo',
];

function card(name: string): HTMLElement {
  const item = screen.getByRole('heading', { level: 2, name }).closest('li');
  if (item === null) throw new Error(`no card for ${name}`);
  return item;
}

describe('the sources page', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockRejectedValue(new Error('offline')),
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows the site header, its title and its introduction, without calling the API', () => {
    render(<SourcesPage />);

    const header = screen.getByRole('banner');
    expect(
      within(header).getByRole('link', { name: 'House Atlas' }),
    ).toBeDefined();
    expect(
      within(header).getByRole('searchbox', { name: 'Rechercher une adresse' }),
    ).toBeDefined();
    expect(within(header).getByRole('link', { name: 'Carte' })).toBeDefined();
    const main = screen.getByRole('main');
    expect(within(main).getByRole('heading', { level: 1 }).textContent).toBe(
      'Sources des données',
    );
    expect(
      within(main).getByText(
        'House Atlas assemble des données publiques françaises. Chaque information du site nomme sa source ; voici leur détail.',
      ),
    ).toBeDefined();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('lists the eighteen sources in order, one item each', () => {
    render(<SourcesPage />);

    const list = within(screen.getByRole('main')).getByRole('list');
    const items = within(list).getAllByRole('listitem');
    expect(
      items.map(
        (item) => within(item).getByRole('heading', { level: 2 }).textContent,
      ),
    ).toEqual(NAMES);
  });

  it.each([
    {
      name: 'Plan IGN',
      producer: 'IGN',
      use: 'Utilisée pour le fond de la carte et des petites cartes des pages.',
      licence: 'Licence Ouverte 2.0',
      url: 'https://www.data.gouv.fr/datasets/plan-ign',
    },
    {
      name: 'Base de données nationale des bâtiments (BDNB)',
      producer: 'CSTB',
      use: "Utilisée pour les caractéristiques des bâtiments, leur protection au titre du patrimoine, leurs logements sociaux, les réseaux de chaleur proches, les autorisations d'urbanisme des parcelles, la consommation d'électricité des immeubles et l'îlot de chaleur des quartiers.",
      licence: 'Licence Ouverte 2.0',
      url: 'https://bdnb.io',
    },
    {
      name: 'Revenus des ménages (Filosofi)',
      producer: 'Insee',
      use: 'Utilisée pour le niveau de vie des quartiers et des communes.',
      licence: 'Licence Ouverte 2.0',
      url: 'https://www.insee.fr/fr/metadonnees/source/serie/s1172',
    },
    {
      name: 'Ma connexion internet',
      producer: 'ARCEP',
      use: 'Utilisée pour la fibre et les autres accès à internet de chaque adresse.',
      licence: 'Licence Ouverte 2.0',
      url: 'https://www.data.gouv.fr/datasets/ma-connexion-internet/',
    },
    {
      name: 'Cartes de bruit stratégiques',
      producer: 'Cerema',
      use: "Utilisée pour l'exposition au bruit de la route et du train de chaque adresse.",
      licence: 'Licence Ouverte 2.0',
      url: 'https://www.data.gouv.fr/fr/datasets/cartes-de-bruit-strategiques-des-reseaux-routiers-et-ferroviaires-non-concedes-directive-europeenne-2002-49-ce/',
    },
    {
      name: 'Réseau Tisséo',
      producer: 'Tisséo',
      use: 'Utilisée pour les arrêts et les lignes de transport à proximité.',
      licence: 'ODbL',
      url: 'https://www.data.gouv.fr/datasets/tisseo-reseau-transport-urbain-toulousain',
    },
  ])(
    'gives the producer, use, licence and official site of $name',
    ({ name, producer, use, licence, url }) => {
      render(<SourcesPage />);

      const item = card(name);
      const lines = [...item.querySelectorAll('p')].map(
        ({ textContent }) => textContent,
      );
      expect(lines).toEqual([
        `Producteur : ${producer}`,
        use,
        `Licence : ${licence}`,
        'Site officiel',
      ]);
      const link = within(item).getByRole('link', {
        name: `Site officiel de ${name} (nouvel onglet)`,
      });
      expect(link.getAttribute('href')).toBe(url);
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link.className).toBe('text-foreground underline');
    },
  );

  it('ends with the site footer, its sources link marked as the current page', () => {
    render(<SourcesPage />);

    const footer = screen.getByRole('contentinfo');
    expect(
      screen.getByRole('main').compareDocumentPosition(footer) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      within(footer)
        .getByRole('link', { name: 'Sources des données' })
        .getAttribute('aria-current'),
    ).toBe('page');
  });

  it('is titled after the page and stays out of search engines', () => {
    expect(metadata.title).toBe('Sources des données · House Atlas');
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
