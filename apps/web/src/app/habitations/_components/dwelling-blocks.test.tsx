import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  florealDiagnosis,
  florealDwelling,
  stubSheetApi,
  withoutDiagnosis,
} from '../../../../test/dwelling-fixtures';
import { resetFake } from '../../../../test/maplibre-fake';
import { DwellingSheet } from './dwelling-sheet';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const block = (name: string): HTMLElement =>
  screen.getByRole('region', { name, hidden: true });

const sourceOf = (name: string) => {
  const details = block(name).querySelector('details');
  if (details === null) throw new Error(`no source in ${name}`);
  return details;
};

describe('DwellingSheet blocks', () => {
  beforeEach(() => stubSheetApi());

  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('keeps its blocks in reading order, without an address block', () => {
    render(<DwellingSheet dwelling={florealDwelling} />);

    const titles = screen
      .getAllByRole('heading', { level: 2, hidden: true })
      .map(({ textContent }) => textContent);
    expect(titles).toEqual([
      'Énergie',
      'Bâtiment',
      'Rénovation',
      'Copropriété',
      'Services',
      'Risques',
      'Quartier : Le Château',
      'Références',
    ]);
    expect(
      screen.queryByRole('region', { name: 'Adresse', hidden: true }),
    ).toBeNull();
  });

  it('gives each block its tab, in the same order', () => {
    render(<DwellingSheet dwelling={florealDwelling} />);

    const tabs = within(
      screen.getByRole('tablist', { name: 'Rubriques de la fiche' }),
    ).getAllByRole('tab');
    expect(
      tabs.map((tab) => [
        tab.textContent,
        document
          .getElementById(tab.getAttribute('aria-controls') ?? '')
          ?.querySelector('h2')?.textContent,
      ]),
    ).toEqual([
      ['Énergie', 'Énergie'],
      ['Bâtiment', 'Bâtiment'],
      ['Rénovation', 'Rénovation'],
      ['Copropriété', 'Copropriété'],
      ['Services', 'Services'],
      ['Risques', 'Risques'],
      ['Quartier', 'Quartier : Le Château'],
      ['Références', 'Références'],
    ]);
    expect(
      screen
        .getAllByRole('tabpanel', { hidden: true })
        .map((panel) => panel.getAttribute('aria-labelledby')),
    ).toEqual(tabs.map(({ id }) => id));
  });

  it('gathers the identifiers, parcels and IRIS zone in « Références »', () => {
    render(<DwellingSheet dwelling={florealDwelling} />);

    const references = block('Références');
    expect(
      [...references.querySelectorAll('dt')].map(
        ({ textContent }) => textContent,
      ),
    ).toEqual([
      'Identifiant BAN',
      'Identifiant RNB',
      'Parcelle cadastrale',
      'Quartier IRIS',
    ]);
    expect(
      [...references.querySelectorAll('dd')].map(
        ({ textContent }) => textContent,
      ),
    ).toEqual([
      '31044_0329_00018',
      '1K3ZEF251TEQ',
      expect.stringMatching(
        /^Section CB, n° 555 \(3\s021 m²\) · référence 31044000CB0555$/,
      ),
      'Le Château, Balma (310440104)',
    ]);
    expect(references.textContent).toContain(
      'Un IRIS est un quartier défini par l’Insee pour ses statistiques, d’environ 2 000 habitants.',
    );
  });

  it('says what « Références » misses', () => {
    render(<DwellingSheet dwelling={{ ...withoutDiagnosis, iris: null }} />);

    const values = [...block('Références').querySelectorAll('dd')].map(
      ({ textContent }) => textContent,
    );
    expect(values).toEqual([
      '31411_0003_00049',
      'Aucun bâtiment rattaché',
      'Parcelle inconnue',
      'Quartier inconnu',
    ]);
  });

  it('folds each source on one line and unfolds it in full', () => {
    render(
      <DwellingSheet
        dwelling={{
          ...florealDwelling,
          retrievedOn: { ...florealDwelling.retrievedOn, bdnb: '2026-11-21' },
        }}
      />,
    );

    const energy = sourceOf('Énergie');
    expect(energy.open).toBe(false);
    expect(energy.querySelector('summary')?.textContent).toBe(
      'Sources : DPE – ADEME, BDNB (CSTB) · 21/11/2026 · détail',
    );
    fireEvent.click(within(energy).getByText(/^Sources : DPE – ADEME/));
    expect(energy.open).toBe(true);
    expect(
      [...energy.querySelectorAll('p')].map(({ textContent }) => textContent),
    ).toEqual([
      'DPE – ADEME, données récupérées le 18/11/2026',
      'BDNB (CSTB), à partir des données locales de l’énergie (SDES), données récupérées le 21/11/2026',
    ]);
  });

  it('keeps the full text of each source', () => {
    render(<DwellingSheet dwelling={florealDwelling} />);

    const sources = Object.fromEntries(
      [
        'Énergie',
        'Bâtiment',
        'Rénovation',
        'Copropriété',
        'Services',
        'Risques',
        'Références',
      ].map((name) => [
        name,
        [
          sourceOf(name).querySelector('summary')?.textContent,
          ...[...sourceOf(name).querySelectorAll('p')].map(
            ({ textContent }) => textContent,
          ),
        ],
      ]),
    );
    expect(sources).toEqual({
      Énergie: [
        'Sources : DPE – ADEME, BDNB (CSTB) · 18/11/2026 · détail',
        'DPE – ADEME, données récupérées le 18/11/2026',
        'BDNB (CSTB), à partir des données locales de l’énergie (SDES), données récupérées le 18/11/2026',
      ],
      Bâtiment: [
        'Sources : RNB, BDNB (CSTB) · 18/11/2026 · détail',
        'Référentiel national des bâtiments ; BDNB (CSTB), à partir des fichiers fonciers (DGFiP), de la BD TOPO (IGN), du répertoire des logements locatifs des bailleurs sociaux (SDES) et des autorisations d’urbanisme Sitadel (SDES), données récupérées le 18/11/2026',
      ],
      Rénovation: [
        'Source : BDNB (CSTB) · 18/11/2026 · détail',
        'BDNB (CSTB), à partir des études BatEnR du Cerema (cadastre solaire, données géothermiques du BRGM), de France Chaleur Urbaine, des données locales de l’énergie (SDES), de la base Mérimée (ministère de la Culture) et du Géoportail de l’urbanisme, données récupérées le 18/11/2026',
      ],
      Copropriété: [
        'Source : RNIC (Anah) · 18/11/2026 · détail',
        'Registre national d’immatriculation des copropriétés (Anah), fichier du 3e trimestre 2025, données récupérées le 18/11/2026',
      ],
      Services: [
        'Sources : ARCEP, BPE (Insee), Éducation nationale, Tisséo · 20/11/2026 · détail',
        'Ma connexion internet (ARCEP), situation au 30 septembre 2026',
        'Base permanente des équipements 2025 (Insee), Annuaire de l’éducation (ministère de l’Éducation nationale), réseau Tisséo (licence ODbL), données récupérées le 20/11/2026',
      ],
      Risques: [
        'Source : Géorisques · 18/11/2026 · détail',
        'Géorisques (BRGM, ministère de la Transition écologique), données récupérées le 18/11/2026',
      ],
      Références: [
        'Sources : BAN, RNB, Cadastre, IRIS · 18/11/2026 · détail',
        'Base Adresse Nationale, données récupérées le 18/11/2026',
        'Référentiel national des bâtiments, données récupérées le 18/11/2026',
        'Cadastre (Etalab), données récupérées le 18/11/2026',
        'IRIS – Insee, données récupérées le 18/11/2026',
      ],
    });
  });

  it('dates each source with the latest retrieval of its data', () => {
    render(
      <DwellingSheet
        dwelling={{
          ...florealDwelling,
          retrievedOn: {
            ...florealDwelling.retrievedOn,
            gaspar: '2026-11-21',
            iris: '2026-11-22',
          },
        }}
      />,
    );

    expect(sourceOf('Risques').querySelector('summary')?.textContent).toBe(
      'Source : Géorisques · 21/11/2026 · détail',
    );
    expect(sourceOf('Références').querySelector('summary')?.textContent).toBe(
      'Sources : BAN, RNB, Cadastre, IRIS · 22/11/2026 · détail',
    );
    expect(
      within(sourceOf('Références')).getByText(
        'Base Adresse Nationale, données récupérées le 18/11/2026',
      ),
    ).toBeDefined();
  });

  it('names each source without a date when the extract has none', () => {
    render(
      <DwellingSheet dwelling={{ ...florealDwelling, retrievedOn: {} }} />,
    );

    expect(sourceOf('Énergie').querySelector('summary')?.textContent).toBe(
      'Sources : DPE – ADEME, BDNB (CSTB) · détail',
    );
    expect(within(sourceOf('Énergie')).getByText('DPE – ADEME')).toBeDefined();
  });

  it('says when the diagnosis comes from the building, and how many others the address has', () => {
    render(
      <DwellingSheet
        dwelling={{
          ...florealDwelling,
          diagnosis: {
            ...florealDiagnosis,
            scope: 'building',
            othersAtAddress: 2,
          },
        }}
      />,
    );

    expect(within(block('Énergie')).getByText('DPE du bâtiment')).toBeDefined();
    expect(
      within(block('Énergie')).getByText(
        '2 autres DPE publiés à cette adresse',
      ),
    ).toBeDefined();
  });

  it.each([
    ['activity', 'zone d’activités'],
    ['various', 'grande zone peu habitée'],
    ['wholeCommune', 'Balma n’est pas découpée en quartiers IRIS'],
  ] as const)('presents an IRIS zone of kind %s as such', (kind, text) => {
    render(
      <DwellingSheet
        dwelling={{
          ...florealDwelling,
          iris: { code: '310440107', name: 'Zone', kind, commune: 'Balma' },
        }}
      />,
    );

    expect(block('Références').textContent).toContain(text);
  });

  it('presents an IRIS zone of an unknown kind by its name only', () => {
    render(
      <DwellingSheet
        dwelling={{
          ...florealDwelling,
          iris: {
            ...florealDwelling.iris,
            code: '310440104',
            name: 'Le Château',
            kind: null,
            commune: 'Balma',
          },
          parcels: [
            { id: '31044000CB0555', area: null },
            { id: 'unusual', area: 20 },
          ],
        }}
      />,
    );

    const references = block('Références').textContent;
    expect(references).not.toContain('Ce quartier est');
    expect(references).toContain('Parcelles cadastrales');
    expect(references).toContain('Section CB, n° 555 · référence');
    expect(references).toContain('unusual (20 m²)');
  });
});
