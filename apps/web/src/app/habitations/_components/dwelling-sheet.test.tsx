import type { Dwelling } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  balmaRisks,
  florealDiagnosis,
  florealDwelling,
  florealServices,
  gerardPhilipe,
  stubSheetApi,
  withoutDiagnosis,
} from '../../../../test/dwelling-fixtures';
import { DwellingSheet } from './dwelling-sheet';

const sentence = () =>
  screen.getByRole('heading', { level: 1 }).nextElementSibling;

const summary = () => screen.getByRole('region', { name: 'En bref' });

const tile = (title: string): HTMLElement => {
  const label = within(summary()).getByText(title);
  const element = label.parentElement;
  if (element === null) throw new Error(`no tile ${title}`);
  return element;
};

describe('DwellingSheet header', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('gives the commune and the neighbourhood, each linked to its page', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={florealDwelling} />);

    expect(
      screen.queryByRole('navigation', { name: 'Fil d’Ariane' }),
    ).toBeNull();
    expect(screen.getByRole('link', { name: 'Balma' })).toHaveProperty(
      'href',
      'http://localhost:3000/communes/31044',
    );
    expect(screen.getByRole('link', { name: 'Le Château' })).toHaveProperty(
      'href',
      'http://localhost:3000/quartiers/310440104',
    );
  });

  it('links the commune alone for a commune Insee does not split, by the first 5 characters of its IRIS code', () => {
    stubSheetApi();
    render(
      <DwellingSheet
        dwelling={{ ...florealDwelling, iris: withoutDiagnosis.iris }}
      />,
    );

    expect(sentence()?.textContent).toBe(
      'Maison de 79 m², construite en 2000, Pechbusque',
    );
    expect(
      screen
        .getAllByRole('link', { name: 'Pechbusque' })
        .map((link) => link.getAttribute('href')),
    ).toEqual(['/communes/31411']);
  });

  it('keeps the commune as text without a known neighbourhood', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={{ ...florealDwelling, iris: null }} />);

    expect(sentence()?.textContent).toBe(
      'Maison de 79 m², construite en 2000, Balma',
    );
    expect(screen.queryByRole('link', { name: 'Balma' })).toBeNull();
  });

  it('keeps the full label and omits the sentence when neither the IRIS zone nor the address names a commune', () => {
    stubSheetApi();
    render(
      <DwellingSheet
        dwelling={{
          ...withoutDiagnosis,
          address: { ...withoutDiagnosis.address, label: 'Lieu-dit Floréal' },
          iris: null,
        }}
      />,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Lieu-dit Floréal' }),
    ).toBeDefined();
    expect(sentence()).toBeNull();
    expect(
      screen.queryByRole('navigation', { name: 'Fil d’Ariane' }),
    ).toBeNull();
  });

  it('titles the sheet with the address and sums it up in one line', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={florealDwelling} />);

    const title = screen.getByRole('heading', { level: 1 });
    expect(title.textContent).toBe('18 Rue Floréal');
    expect(title.nextElementSibling?.textContent).toBe(
      'Maison de 79 m², construite en 2000, quartier Le Château, Balma',
    );
  });

  it('takes the year of the land files before the one of the DPE', () => {
    stubSheetApi();
    const dwelling: Dwelling = {
      ...florealDwelling,
      diagnosis: { ...florealDiagnosis, buildingType: 'appartement' },
      constructionYear: 2003,
      buildingDetails: {
        groupBuildingCount: 1,
        usage: null,
        constructionYear: 1998,
        wallMaterials: [],
        roofMaterials: [],
        levelCount: 1,
        height: null,
        dwellingCount: null,
        renewablePotential: null,
        electricity: null,
        heritage: null,
        socialHousing: null,
        heatNetwork: null,
      },
    };
    render(<DwellingSheet dwelling={dwelling} />);

    expect(screen.getByText(/, construit en 1998,/)).toBeDefined();
    expect(within(tile('Construction')).getByText('1998')).toBeDefined();
    expect(within(tile('Construction')).getByText('1 niveau')).toBeDefined();
  });

  it('leaves what is missing out of the summary line', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={{ ...gerardPhilipe, iris: null }} />);

    expect(
      screen.getByRole('heading', { level: 1 }).nextElementSibling?.textContent,
    ).toBe('Maison de 70 m², construite en 1962, Balma');
  });

  it('shows the commune alone when only it is known', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={withoutDiagnosis} />);

    expect(sentence()?.textContent).toBe('Pechbusque');
  });

  it('capitalizes the first known part', () => {
    stubSheetApi();
    render(
      <DwellingSheet
        dwelling={{ ...withoutDiagnosis, constructionYear: 2000 }}
      />,
    );
    expect(sentence()?.textContent).toBe('Construit en 2000, Pechbusque');
  });

  it('opens the map on the address', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={florealDwelling} />);

    for (const mapLink of screen.getAllByRole('link', {
      name: 'Voir sur la carte',
    })) {
      expect(mapLink).toHaveProperty('pathname', '/carte');
      expect(mapLink).toHaveProperty('hash', '#18/43.61436/1.49562/0/50');
    }
    expect(
      screen.getByRole('button', { name: 'Copier le lien' }),
    ).toBeDefined();
  });
});

describe('DwellingSheet summary', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows five tiles: labels, dwelling, construction and nearest transport', async () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={florealDwelling} />);

    expect(
      within(tile('Transport le plus proche')).getByText('Chargement…'),
    ).toBeDefined();
    expect(
      await within(tile('Transport le plus proche')).findByText('230 m'),
    ).toBeDefined();
    expect(tile('Transport le plus proche').textContent).toBe(
      'Transport le plus proche230 mBus · Mapad',
    );
    expect(tile('Étiquette énergie').textContent).toBe(
      'Étiquette énergieDDPE du 18/04/2023',
    );
    expect(tile('Étiquette climat').textContent).toBe('Étiquette climatD');
    expect(tile('Logement').textContent).toBe('Logement79 m²Maison');
    expect(tile('Construction').textContent).toBe('Construction20002 niveaux');
  });

  it('says what each tile misses, without its detail', async () => {
    stubSheetApi({ services: { ...florealServices, stop: null } });
    render(<DwellingSheet dwelling={withoutDiagnosis} />);

    expect(
      await within(summary()).findByText('Aucun arrêt Tisséo à moins de 5 km'),
    ).toBeDefined();
    expect(tile('Étiquette énergie').textContent).toBe(
      'Étiquette énergieAucun DPE publié',
    );
    expect(tile('Étiquette climat').textContent).toBe(
      'Étiquette climatAucun DPE publié',
    );
    expect(tile('Logement').textContent).toBe('LogementSurface non renseignée');
    expect(tile('Construction').textContent).toBe('ConstructionAnnée inconnue');
  });

  it('says when the labels of a diagnosis are missing', () => {
    stubSheetApi();
    render(
      <DwellingSheet
        dwelling={{
          ...florealDwelling,
          diagnosis: {
            ...florealDiagnosis,
            energyLabel: null,
            climateLabel: null,
            buildingType: null,
          },
        }}
      />,
    );

    expect(tile('Étiquette énergie').textContent).toBe(
      'Étiquette énergieÉtiquette non renseignée',
    );
    expect(tile('Étiquette climat').textContent).toBe(
      'Étiquette climatÉtiquette non renseignée',
    );
    expect(tile('Logement').textContent).toBe('Logement79 m²');
  });

  it('says when the nearest transport cannot be read', async () => {
    stubSheetApi({ services: new Response(null, { status: 502 }) });
    render(<DwellingSheet dwelling={florealDwelling} />);

    expect(
      await within(tile('Transport le plus proche')).findByText(
        'Indisponible pour le moment',
      ),
    ).toBeDefined();
  });
});

describe('DwellingSheet alerts', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  const alerts = async () => {
    const list = await screen.findByRole('list', { name: 'Alertes' });
    return within(list).getAllByRole('listitem');
  };

  it('warns of every risk, in order, each linked to its block', async () => {
    stubSheetApi({
      risks: {
        ...balmaRisks,
        clayExposure: 'high',
        radonClass: 3,
        seismicZone: 4,
      },
    });
    render(<DwellingSheet dwelling={gerardPhilipe} />);

    const items = await alerts();
    expect(items.map(({ textContent }) => textContent)).toEqual([
      'Exposition forte au retrait-gonflement des argiles à cette adresse : le sol peut bouger et fissurer les maisons. Voir les risques',
      'Étiquette énergie G : ce logement est classé passoire énergétique (étiquette F ou G). Voir l’énergie',
      'Potentiel radon élevé dans la commune (catégorie 3) : une mesure du radon dans le logement est conseillée. Voir les risques',
      'Sismicité moyenne dans la commune (zone 4) : des règles de construction parasismique s’appliquent. Voir les risques',
    ]);
    expect(
      items.map((item) => within(item).getByRole('link').getAttribute('href')),
    ).toEqual(['#risques', '#energie', '#risques', '#risques']);
    expect(screen.getByRole('tab', { name: 'Risques' })).toBeDefined();
    expect(screen.getByRole('tab', { name: 'Énergie' })).toBeDefined();
  });

  it('warns of a strong seismic zone and of an F label', async () => {
    stubSheetApi({
      risks: { ...balmaRisks, clayExposure: 'medium', seismicZone: 5 },
    });
    render(
      <DwellingSheet
        dwelling={{
          ...florealDwelling,
          diagnosis: { ...florealDiagnosis, energyLabel: 'F' },
        }}
      />,
    );

    expect((await alerts()).map(({ textContent }) => textContent)).toEqual([
      'Étiquette énergie F : ce logement est classé passoire énergétique (étiquette F ou G). Voir l’énergie',
      'Sismicité forte dans la commune (zone 5) : des règles de construction parasismique s’appliquent. Voir les risques',
    ]);
  });

  it('warns of the clay of 18 Rue Floréal only', async () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={florealDwelling} />);

    expect(await alerts()).toHaveLength(1);
  });

  it('shows no alert when nothing calls for one', async () => {
    stubSheetApi({
      risks: {
        ...balmaRisks,
        clayExposure: null,
        radonClass: 2,
        seismicZone: 3,
      },
    });
    render(<DwellingSheet dwelling={withoutDiagnosis} />);

    await within(
      screen.getByRole('region', { name: 'Risques', hidden: true }),
    ).findByText(/ne remplacent pas/);
    expect(screen.queryByRole('list', { name: 'Alertes' })).toBeNull();
  });
});
