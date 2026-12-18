import type {
  BuildingElectricity,
  DwellingBuildingDetails,
  DwellingDiagnosis,
} from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  florealDiagnosis,
  florealDwelling,
  stubSheetApi,
} from '../../../../test/dwelling-fixtures';
import { resetFake } from '../../../../test/maplibre-fake';
import {
  CLOSING_GROUPS,
  ELECTRICITY_GROUP,
  energyGroups,
} from '../../../../test/sheet-reading';
import type { BlockSource } from '../_lib/sheet-sources';
import { DiagnosisBlock } from './diagnosis-block';
import { DwellingSheet } from './dwelling-sheet';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const electricity: BuildingElectricity = {
  years: [
    { year: 2022, meterCount: 24, perDwelling: 1720 },
    { year: 2024, meterCount: 26, perDwelling: 1650 },
    { year: 2021, meterCount: 22, perDwelling: 1810 },
  ],
  diagnosisEstimate: { perDwelling: 2400, diagnosisCount: 5 },
};

const building: DwellingBuildingDetails = {
  groupBuildingCount: 1,
  usage: 'collectiveHousing',
  constructionYear: 1975,
  wallMaterials: ['concrete'],
  roofMaterials: ['tile'],
  levelCount: 6,
  height: 18,
  dwellingCount: 40,
  renewablePotential: null,
  electricity,
  heritage: null,
  socialHousing: null,
  heatNetwork: null,
};

const source: BlockSource = {
  title: 'Sources',
  name: 'DPE – ADEME, BDNB (CSTB)',
  date: undefined,
  details: [],
};

function show({
  details = building,
  rnbId = 'B27PGXW7RS7W',
  diagnosis = florealDiagnosis,
}: {
  details?: DwellingBuildingDetails | null;
  rnbId?: string | null;
  diagnosis?: DwellingDiagnosis | null;
} = {}) {
  render(
    <DiagnosisBlock
      diagnosis={diagnosis}
      constructionYear={1975}
      rnbId={rnbId}
      buildingDetails={details}
      source={source}
    />,
  );
}

const withElectricity = (
  change: Partial<BuildingElectricity>,
  groupBuildingCount = 1,
): DwellingBuildingDetails => ({
  ...building,
  groupBuildingCount,
  electricity: { ...electricity, ...change },
});

function group(): HTMLElement {
  const heading = screen.getByRole('heading', { name: ELECTRICITY_GROUP });
  const element = heading.parentElement;
  if (element === null) throw new Error('no electricity group');
  return element;
}

const spaced = (text: string | null | undefined): string | undefined =>
  text?.replace(/\s/gu, ' ');

const cards = (): (string | undefined)[] =>
  within(group())
    .queryAllByRole('listitem')
    .map(({ textContent }) => spaced(textContent));

const rows = (): (string | undefined)[][] =>
  within(group())
    .getAllByRole('row')
    .map((row) =>
      [...row.querySelectorAll('th, td')].map(({ textContent }) =>
        spaced(textContent),
      ),
    );

const paragraphs = (): (string | undefined)[] =>
  [...group().querySelectorAll('p')].map(({ textContent }) =>
    spaced(textContent),
  );

const WITH_ESTIMATE =
  'Un écart est normal : le compteur mesure aussi les appareils, que le DPE ne compte pas, et dépend des habitudes des occupants.';
const WITHOUT_ESTIMATE =
  'Ce chiffre compte l’électricité des compteurs des logements, appareils compris, mais ni le gaz ni un chauffage collectif. Il ne se compare pas à la consommation estimée par un DPE.';

describe('BuildingElectricity in the energy block', () => {
  afterEach(cleanup);

  it('ends the block with the real and estimated consumption, the note and the years, latest first', () => {
    show();

    expect(energyGroups()).toEqual(['Le diagnostic', ...CLOSING_GROUPS]);
    expect(cards()).toEqual([
      'Consommation réelle1 650 kWh par logement et par anMoyenne de 26 compteurs résidentiels en 2024, appareils compris',
      'Estimation des DPE2 400 kWh par logement et par anMoyenne de 5 DPE d’appartement, chauffage et eau chaude électriques',
    ]);
    expect(paragraphs()).toEqual([WITH_ESTIMATE]);
    expect(
      within(group()).getByRole('table', { name: 'Par année' }),
    ).toBeDefined();
    expect(rows()).toEqual([
      ['Année', 'Par logement', 'Compteurs'],
      ['2024', '1 650 kWh', '26'],
      ['2022', '1 720 kWh', '24'],
      ['2021', '1 810 kWh', '22'],
    ]);
  });

  it('shows one card and says what the figure counts without an estimate', () => {
    show({ details: withElectricity({ diagnosisEstimate: null }) });

    expect(cards()).toEqual([
      'Consommation réelle1 650 kWh par logement et par anMoyenne de 26 compteurs résidentiels en 2024, appareils compris',
    ]);
    expect(paragraphs()).toEqual([WITHOUT_ESTIMATE]);
  });

  it('shows an old single year without a table', () => {
    show({
      details: withElectricity({
        years: [{ year: 2019, meterCount: 12, perDwelling: 980 }],
      }),
    });

    expect(cards()[0]).toBe(
      'Consommation réelle980 kWh par logement et par anMoyenne de 12 compteurs résidentiels en 2019, appareils compris',
    );
    expect(within(group()).queryByRole('table')).toBeNull();
  });

  it('says the figures cover a group of attached buildings, before the cards', () => {
    show({ details: withElectricity({}, 3) });

    const callout = within(group()).getByText(
      'Ces informations portent sur un ensemble de 3 bâtiments accolés.',
    );
    const list = within(group()).getByRole('list');
    expect(
      callout.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('leaves the group of attached buildings unsaid for a single building', () => {
    show();

    expect(within(group()).queryByText(/bâtiments accolés/)).toBeNull();
  });

  it.each([
    ['no building', { rnbId: null }, 'Aucun bâtiment rattaché'],
    [
      'a building the BDNB does not know',
      { details: null },
      'Aucune donnée de la BDNB pour ce bâtiment',
    ],
    [
      'no published consumption',
      { details: { ...building, groupBuildingCount: 3, electricity: null } },
      'Aucune consommation publiée pour ce bâtiment : elle ne l’est que pour des immeubles d’au moins 10 logements.',
    ],
    [
      'a consumption without any year',
      { details: withElectricity({ years: [] }, 3) },
      'Aucune consommation publiée pour ce bâtiment : elle ne l’est que pour des immeubles d’au moins 10 logements.',
    ],
  ])('says so with %s', (_, props, message) => {
    show(props);

    expect(group().textContent).toBe(`${ELECTRICITY_GROUP}${message}`);
  });

  it('keeps the group for an address without a DPE', () => {
    show({ diagnosis: null });

    expect(screen.getByText('Aucun DPE publié')).toBeDefined();
    expect(energyGroups()).toEqual([ELECTRICITY_GROUP]);
    expect(cards()).toHaveLength(2);
  });
});

describe('BuildingElectricity on the dwelling sheet', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('leaves the summary as it is', () => {
    stubSheetApi();
    const { unmount } = render(
      <DwellingSheet
        dwelling={{
          ...florealDwelling,
          buildingDetails: { ...building, electricity: null },
        }}
      />,
    );
    const before = screen.getByRole('region', { name: 'En bref' }).innerHTML;
    unmount();

    render(
      <DwellingSheet
        dwelling={{ ...florealDwelling, buildingDetails: building }}
      />,
    );

    expect(screen.getByRole('region', { name: 'En bref' }).innerHTML).toBe(
      before,
    );
    expect(
      within(
        screen.getByRole('region', { name: 'Énergie', hidden: true }),
      ).getByText(/1\s650 kWh par logement et par an/),
    ).toBeDefined();
  });
});
