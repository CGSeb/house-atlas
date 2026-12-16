import type { Dwelling, DwellingDiagnosis } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DwellingSheet } from './dwelling-sheet';

const address = {
  id: '31044_0329_00018',
  label: '18 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.49534,
  latitude: 43.61425,
};

const diagnosis: DwellingDiagnosis = {
  scope: 'address',
  issuedOn: '2023-04-18',
  energyLabel: 'D',
  climateLabel: 'B',
  buildingType: 'maison',
  livingArea: 79.6,
  isNew: false,
  othersAtAddress: 0,
};

const complete: Dwelling = {
  address,
  diagnosis,
  constructionYear: 2000,
  buildingDetails: null,
  condominium: null,
  parcels: [{ id: '31044000CB0555', area: 3021 }],
  iris: {
    code: '310440104',
    name: 'Le Château',
    kind: 'housing',
    commune: 'Balma',
  },
  retrievedOn: {
    ban: '2026-11-18',
    rnb: '2026-11-18',
    bdnb: '2026-11-18',
    rnic: '2026-11-18',
    dpe: '2026-11-18',
    parcels: '2026-11-18',
    iris: '2026-11-18',
    clay: '2026-11-18',
    'hazard-zoning': '2026-11-18',
    gaspar: '2026-11-18',
    bpe: '2026-11-19',
    education: '2026-11-20',
    tisseo: '2026-11-18',
  },
};

const bare: Dwelling = {
  address: { ...address, rnbId: null },
  diagnosis: null,
  constructionYear: null,
  buildingDetails: null,
  condominium: null,
  parcels: [],
  iris: null,
  retrievedOn: {
    ban: '2026-11-18',
    rnb: '2026-11-18',
    dpe: '2026-11-18',
    parcels: '2026-11-18',
    iris: '2026-11-18',
    clay: '2026-11-18',
    'hazard-zoning': '2026-11-18',
    gaspar: '2026-11-18',
  },
};

const block = (name: string): HTMLElement =>
  screen.getByRole('region', { name });

const dpe = () => block('Diagnostic de performance énergétique (DPE)');

describe('DwellingSheet', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(null, { status: 502 })),
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows every block of a complete address', () => {
    render(<DwellingSheet dwelling={complete} />);

    expect(
      screen.getByRole('heading', { level: 1, name: address.label }),
    ).toBeDefined();
    for (const value of ['D', 'B', '2000', 'Maison', '80 m²']) {
      expect(within(dpe()).getByText(value)).toBeDefined();
    }
    expect(within(dpe()).getByText('DPE du 18/04/2023')).toBeDefined();
    expect(within(dpe()).getByText('Type de logement')).toBeDefined();
    expect(within(dpe()).queryByText('DPE du bâtiment')).toBeNull();
    expect(within(dpe()).queryByText(/autres? DPE publiés?/)).toBeNull();
    expect(within(block('Bâtiment')).getByText('1K3ZEF251TEQ')).toBeDefined();
    expect(block('Bâtiment').textContent).toContain(
      'Sources : Référentiel national des bâtiments ; BDNB (CSTB), à partir des fichiers fonciers (DGFiP) et de la BD TOPO (IGN), données récupérées le 18/11/2026',
    );
    expect(block('Parcelle cadastrale').textContent).toMatch(
      /Section CB, n° 555 \(3\s021 m²\)/,
    );
    const iris = block('Quartier IRIS');
    for (const value of ['Le Château', 'Balma', '310440104']) {
      expect(within(iris).getByText(value)).toBeDefined();
    }
    expect(iris.textContent).toContain('Un IRIS est un quartier');
    const mapLink = screen.getByRole('link', { name: 'Voir sur la carte' });
    expect(mapLink).toHaveProperty('pathname', '/carte');
    expect(mapLink).toHaveProperty('hash', '#18/43.61425/1.49534');
  });

  it('names each source in plain words with the date of the extract', () => {
    render(<DwellingSheet dwelling={complete} />);

    expect(
      screen.getAllByText(/^Source : /).map(({ textContent }) => textContent),
    ).toEqual(
      [
        'Base Adresse Nationale',
        'Registre national d’immatriculation des copropriétés (Anah), fichier du 3e trimestre 2025',
        'DPE – ADEME',
        'Géorisques (BRGM, ministère de la Transition écologique)',
        'Cadastre (Etalab)',
        'IRIS – Insee',
      ].map((name) => `Source : ${name}, données récupérées le 18/11/2026`),
    );
  });

  it('dates each block with the retrieval of its own source', () => {
    render(
      <DwellingSheet
        dwelling={{
          ...complete,
          retrievedOn: { ...complete.retrievedOn, dpe: '2026-11-20' },
        }}
      />,
    );

    expect(
      screen.getByText(
        'Source : DPE – ADEME, données récupérées le 20/11/2026',
      ),
    ).toBeDefined();
    expect(
      screen.getByText(
        'Source : Base Adresse Nationale, données récupérées le 18/11/2026',
      ),
    ).toBeDefined();
  });

  it('dates the risks with the most recent retrieval of their sources', () => {
    render(
      <DwellingSheet
        dwelling={{
          ...complete,
          retrievedOn: {
            ...complete.retrievedOn,
            'hazard-zoning': '2026-11-21',
            gaspar: '2026-11-20',
          },
        }}
      />,
    );

    expect(
      screen.getByText(
        'Source : Géorisques (BRGM, ministère de la Transition écologique), données récupérées le 21/11/2026',
      ),
    ).toBeDefined();
  });

  it('shows the nearby services just before the parcels, dated by their latest source', () => {
    render(<DwellingSheet dwelling={complete} />);

    const blocks = screen
      .getAllByRole('region')
      .map((region) => region.getAttribute('aria-labelledby'));
    expect(blocks.indexOf('services-title') + 1).toBe(
      blocks.indexOf('parcel-title'),
    );
    expect(
      screen.getByText(
        'Sources : Base permanente des équipements 2025 (Insee), Annuaire de l’éducation (ministère de l’Éducation nationale), réseau Tisséo (licence ODbL), données récupérées le 20/11/2026',
      ),
    ).toBeDefined();
  });

  it('names each source without a date when the extract has none', () => {
    render(<DwellingSheet dwelling={{ ...complete, retrievedOn: {} }} />);

    expect(screen.getByText('Source : DPE – ADEME')).toBeDefined();
  });

  it('says when the diagnosis comes from the building', () => {
    render(
      <DwellingSheet
        dwelling={{
          ...complete,
          diagnosis: { ...diagnosis, scope: 'building' },
        }}
      />,
    );

    expect(within(dpe()).getByText('DPE du bâtiment')).toBeDefined();
  });

  it.each([
    [1, '1 autre DPE publié à cette adresse'],
    [119, '119 autres DPE publiés à cette adresse'],
  ])('counts %i other diagnoses of the address', (others, text) => {
    render(
      <DwellingSheet
        dwelling={{
          ...complete,
          diagnosis: { ...diagnosis, othersAtAddress: others },
        }}
      />,
    );

    expect(within(dpe()).getByText(text)).toBeDefined();
  });

  it('says each missing piece of data in its own words', () => {
    render(<DwellingSheet dwelling={bare} />);

    expect(
      within(block('Bâtiment')).getByText('Aucun bâtiment rattaché'),
    ).toBeDefined();
    expect(within(dpe()).getByText('Aucun DPE publié')).toBeDefined();
    expect(within(dpe()).getByText('Année inconnue')).toBeDefined();
    expect(
      within(block('Parcelle cadastrale')).getByText('Parcelle inconnue'),
    ).toBeDefined();
    expect(
      within(block('Quartier IRIS')).getByText('Quartier inconnu'),
    ).toBeDefined();
  });

  it('says which fields of a diagnosis are missing', () => {
    render(
      <DwellingSheet
        dwelling={{
          ...complete,
          constructionYear: null,
          diagnosis: {
            ...diagnosis,
            issuedOn: null,
            energyLabel: null,
            climateLabel: null,
            buildingType: null,
            livingArea: null,
          },
          parcels: [
            { id: '31044000CB0555', area: null },
            { id: 'unusual', area: 20 },
          ],
        }}
      />,
    );

    expect(within(dpe()).getByText('DPE non daté')).toBeDefined();
    expect(within(dpe()).getByText('Surface non renseignée')).toBeDefined();
    expect(within(dpe()).getByText('Année inconnue')).toBeDefined();
    expect(within(dpe()).getByText('Type non renseigné')).toBeDefined();
    expect(within(dpe()).getAllByText('Étiquette non renseignée')).toHaveLength(
      2,
    );
    const parcels = block('Parcelles cadastrales').textContent;
    expect(parcels).toContain('Section CB, n° 555 · référence');
    expect(parcels).toContain('unusual (20 m²)');
  });

  it.each([
    ['activity', 'zone d’activités'],
    ['various', 'grande zone peu habitée'],
    ['wholeCommune', 'Balma n’est pas découpée en quartiers IRIS'],
  ] as const)('presents an IRIS zone of kind %s as such', (kind, text) => {
    render(
      <DwellingSheet
        dwelling={{
          ...complete,
          iris: { code: '310440107', name: 'Zone', kind, commune: 'Balma' },
        }}
      />,
    );

    expect(block('Quartier IRIS').textContent).toContain(text);
  });

  it('presents an IRIS zone of an unknown kind by its name only', () => {
    render(
      <DwellingSheet
        dwelling={{
          ...complete,
          iris: {
            code: '310440104',
            name: 'Le Château',
            kind: null,
            commune: 'Balma',
          },
        }}
      />,
    );

    const iris = block('Quartier IRIS').textContent;
    expect(iris).toContain('Le Château');
    expect(iris).not.toContain('Ce quartier est');
  });
});
