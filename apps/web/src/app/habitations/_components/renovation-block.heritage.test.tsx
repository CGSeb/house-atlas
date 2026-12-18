import type {
  BuildingHeritage,
  DwellingBuildingDetails,
  RenewablePotential,
} from '@house-atlas/shared';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { RenovationBlock } from './renovation-block';

const favourable: RenewablePotential = {
  solarThermal: { verdict: 'favourable' },
  probeGeothermal: { verdict: 'favourable', minorGeothermal: 'eligible' },
  aquiferGeothermal: {
    verdict: 'favourable',
    minorGeothermal: 'eligible',
    potential: 'high',
    wellSpace: true,
  },
};

const RENEWABLE_CARDS = [
  'card: Solaire thermique | Favorable | Capteurs en toiture pour l’eau chaude',
  'card: Géothermie sur sondes | Favorable | Déclaration simple (géothermie de minime importance)',
  'card: Géothermie sur nappe | Favorable | Déclaration simple (géothermie de minime importance)',
];
const DISCLAIMER =
  'Une première indication, calculée pour chaque bâtiment à partir de données nationales : elle ne remplace pas l’étude d’un professionnel.';
const ATTACHED =
  'Ces informations portent sur un ensemble de 3 bâtiments accolés.';
const MONUMENT_NOTE =
  'Les travaux sur un monument historique demandent en général l’accord de l’État, hors entretien courant : contactez la direction régionale des affaires culturelles (DRAC) avant de commencer.';
const SURROUNDINGS_NOTE =
  'Aux abords d’un monument, les travaux peuvent demander une autorisation, avec l’accord de l’architecte des Bâtiments de France : vérifiez en mairie avant de commencer.';
const PLAN_NOTE =
  'Ce périmètre du PLU peut être propre à la commune ou reprendre un site patrimonial remarquable : les règles à respecter se vérifient en mairie.';
const PLAN_CARD =
  'card: Plan local d’urbanisme | Patrimoine bâti repéré | Bâtiment situé dans un périmètre patrimonial du PLU';
const MISSING_HERITAGE =
  'Aucune protection repérée pour ce bâtiment. Cette source n’identifie ni les sites patrimoniaux remarquables ni les sites classés ou inscrits : vérifiez en mairie avant des travaux extérieurs.';
const MISSING_RENEWABLE =
  'Aucune indication sur les énergies renouvelables pour ce bâtiment.';
const HEAT_NETWORK = [
  '# Réseau de chaleur',
  'Aucun réseau de chaleur repéré près de ce bâtiment. Les maisons sont rarement étudiées.',
  'Estimation à partir des réseaux et des projets connus : un bâtiment déjà raccordé peut ne pas être repéré ici.',
];

const surroundings = (
  name: string | null,
  distance: number | null = null,
): BuildingHeritage => ({
  monumentStatus: 'surroundings',
  monument: name === null ? null : { name, distance },
  planHeritage: false,
});

const monument: BuildingHeritage = {
  monumentStatus: 'monument',
  monument: { name: 'Château de Thégra', distance: null },
  planHeritage: false,
};

const details = (
  heritage: BuildingHeritage | null,
  renewablePotential: RenewablePotential | null = favourable,
  groupBuildingCount = 1,
): DwellingBuildingDetails => ({
  groupBuildingCount,
  usage: 'individualHousing',
  constructionYear: 1995,
  wallMaterials: [],
  roofMaterials: [],
  levelCount: 2,
  height: 5.2,
  dwellingCount: 1,
  renewablePotential,
  electricity: null,
  heritage,
  socialHousing: null,
  heatNetwork: null,
});

function renderBlock(buildingDetails: DwellingBuildingDetails): void {
  render(
    <RenovationBlock
      rnbId="29SEZFRXTAXT"
      details={buildingDetails}
      source={{
        title: 'Source',
        name: 'BDNB (CSTB)',
        date: undefined,
        details: ['Détail de la BDNB'],
      }}
    />,
  );
}

function line(element: Element): string {
  if (element.tagName === 'H3') return `# ${element.textContent}`;
  if (element.tagName === 'LI') {
    const parts = [...(element.firstElementChild?.children ?? [])].slice(1);
    return `card: ${parts.map(({ textContent }) => textContent).join(' | ')}`;
  }
  return element.textContent;
}

function outline(): string[] {
  const content = screen
    .getAllByRole('heading', { level: 3 })[0]
    ?.closest('div.text-sm');
  if (content === null || content === undefined) throw new Error('No block');
  return [...content.querySelectorAll('h3, li, p')].map(line);
}

const heritageOutline = (): string[] =>
  outline().slice(outline().indexOf('# Patrimoine'));

describe('RenovationBlock heritage group', () => {
  afterEach(cleanup);

  it('shows a historic monument with its name, after the renewable group', () => {
    renderBlock(details(monument));

    expect(outline()).toEqual([
      '# Énergies renouvelables',
      ...RENEWABLE_CARDS,
      DISCLAIMER,
      ...HEAT_NETWORK,
      '# Patrimoine',
      'card: Monuments historiques | Repéré comme monument historique | Château de Thégra',
      MONUMENT_NOTE,
    ]);
    const heading = screen.getByRole('heading', { name: 'Patrimoine' });
    expect(heading.classList.contains('text-tone-energy')).toBe(true);
    expect(screen.queryByText(MISSING_HERITAGE)).toBeNull();
    expect(
      screen.getByText(MONUMENT_NOTE).classList.contains('text-muted'),
    ).toBe(true);
  });

  it('shows surroundings at 88 m and the PLU heritage, two cards and two notes in order', () => {
    renderBlock(
      details({ ...surroundings('Château de Thégra', 88), planHeritage: true }),
    );

    expect(heritageOutline()).toEqual([
      '# Patrimoine',
      'card: Monuments historiques | Aux abords d’un monument historique | Château de Thégra, à 90 m',
      PLAN_CARD,
      SURROUNDINGS_NOTE,
      PLAN_NOTE,
    ]);
    expect(screen.queryByText(MISSING_HERITAGE)).toBeNull();
  });

  it.each([
    [0, 'Château de Thégra, à moins de 10 m'],
    [9, 'Château de Thégra, à moins de 10 m'],
    [10, 'Château de Thégra, à 10 m'],
    [1486, 'Château de Thégra, à 1,5 km'],
  ])('writes surroundings at %i m as « %s »', (distance, detail) => {
    renderBlock(details(surroundings('Château de Thégra', distance)));

    expect(heritageOutline()[1]).toBe(
      `card: Monuments historiques | Aux abords d’un monument historique | ${detail}`,
    );
  });

  it('shows the name alone for surroundings without a distance', () => {
    renderBlock(details(surroundings('Château de Thégra')));

    expect(heritageOutline()[1]).toBe(
      'card: Monuments historiques | Aux abords d’un monument historique | Château de Thégra',
    );
  });

  it('shows no detail line without a monument name', () => {
    renderBlock(details(surroundings(null)));

    expect(heritageOutline()).toEqual([
      '# Patrimoine',
      'card: Monuments historiques | Aux abords d’un monument historique',
      SURROUNDINGS_NOTE,
    ]);
  });

  it('capitalizes the first letter of a lower-case name only', () => {
    renderBlock(details(surroundings('eglise saint-roch', 240)));

    expect(heritageOutline()[1]).toBe(
      'card: Monuments historiques | Aux abords d’un monument historique | Eglise saint-roch, à 240 m',
    );
  });

  it('shows the PLU heritage alone, without the architect', () => {
    renderBlock(
      details({ monumentStatus: null, monument: null, planHeritage: true }),
    );

    expect(heritageOutline()).toEqual(['# Patrimoine', PLAN_CARD, PLAN_NOTE]);
    expect(screen.queryByText(/architecte/)).toBeNull();
  });

  it('says no protection is identified, under the group title, without notes', () => {
    renderBlock(details(null));

    expect(heritageOutline()).toEqual(['# Patrimoine', MISSING_HERITAGE]);
    expect(
      screen.getByText(MISSING_HERITAGE).classList.contains('text-muted'),
    ).toBe(false);
    expect(screen.queryByText(/pas protégé/)).toBeNull();
  });

  it('keeps the heritage group when the renewable indication is missing', () => {
    renderBlock(details(monument, null));

    expect(outline()).toEqual([
      '# Énergies renouvelables',
      MISSING_RENEWABLE,
      ...HEAT_NETWORK,
      '# Patrimoine',
      'card: Monuments historiques | Repéré comme monument historique | Château de Thégra',
      MONUMENT_NOTE,
    ]);
  });

  it('shows both messages when nothing is known', () => {
    renderBlock(details(null, null));

    expect(outline()).toEqual([
      '# Énergies renouvelables',
      MISSING_RENEWABLE,
      ...HEAT_NETWORK,
      '# Patrimoine',
      MISSING_HERITAGE,
    ]);
  });
});

describe('RenovationBlock attached buildings callout', () => {
  afterEach(cleanup);

  it.each([
    ['both groups have cards', details(monument, favourable, 3)],
    ['only the renewable group has cards', details(null, favourable, 3)],
    ['only the heritage group has cards', details(monument, null, 3)],
  ])('shows it once, at the top, when %s', (_, buildingDetails) => {
    renderBlock(buildingDetails);

    expect(outline()[0]).toBe(ATTACHED);
    expect(screen.getAllByText(ATTACHED)).toHaveLength(1);
  });

  it('hides it when no group has cards', () => {
    renderBlock(details(null, null, 3));

    expect(screen.queryByText(ATTACHED)).toBeNull();
    expect(outline()).toEqual([
      '# Énergies renouvelables',
      MISSING_RENEWABLE,
      ...HEAT_NETWORK,
      '# Patrimoine',
      MISSING_HERITAGE,
    ]);
  });
});
