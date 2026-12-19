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
import {
  CLOSING_GROUPS,
  ELECTRICITY_GROUP,
  energyGroups,
} from '../../../../test/sheet-reading';
import type { BlockSource } from '../_lib/sheet-sources';
import { DiagnosisBlock } from './diagnosis-block';
import { DwellingSheet } from './dwelling-sheet';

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
  return screen.getByRole('region', { name: ELECTRICITY_GROUP });
}

const spaced = (text: string | null | undefined): string | undefined =>
  text?.replace(/\s/gu, ' ');

const rows = (): (string | undefined)[][] =>
  within(group())
    .getAllByRole('row')
    .map((row) =>
      [...row.querySelectorAll('th, td')].map(({ textContent }) =>
        spaced(textContent),
      ),
    );

const barWidths = (): string[] =>
  [...group().querySelectorAll('[aria-hidden="true"] > div')].map((bar) =>
    bar instanceof HTMLElement ? bar.style.width : '',
  );

const paragraphs = (): (string | undefined)[] =>
  [...group().querySelectorAll('p')].map(({ textContent }) =>
    spaced(textContent),
  );

const WITH_ESTIMATE =
  'Un écart est normal : le compteur mesure aussi les appareils, que le DPE ne compte pas, et dépend des habitudes des occupants.';
const WITHOUT_ESTIMATE =
  'Ce chiffre compte l’électricité des compteurs des logements, appareils compris, mais ni le gaz ni un chauffage collectif. Il ne se compare pas à la consommation estimée par un DPE.';

const LATEST = '1 650 kWhpar logement en 2024, en moyenne sur 26 compteurs.';
const ESTIMATE_LINE =
  'Estimation des DPE : 2 400 kWhMoyenne de 5 DPE d’appartement, chauffage et eau chaude électriques';

describe('BuildingElectricity in the energy block', () => {
  afterEach(cleanup);

  it('ends the block with the latest figure, the estimate, the note and the years, latest first', () => {
    show();

    expect(energyGroups()).toEqual([
      'Le diagnostic',
      'Ce que la maison consomme',
      ...CLOSING_GROUPS,
    ]);
    expect(within(group()).queryAllByRole('listitem')).toHaveLength(0);
    expect(paragraphs()).toEqual([
      '1 650 kWh',
      'par logement en 2024, en moyenne sur 26 compteurs.',
      'Estimation des DPE : 2 400 kWh',
      'Moyenne de 5 DPE d’appartement, chauffage et eau chaude électriques',
      WITH_ESTIMATE,
    ]);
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

  it('draws one hidden bar per year, as long as its value, the latest in ink', () => {
    show();

    expect(barWidths()).toEqual([
      `${(1650 / 1810) * 100}%`,
      `${(1720 / 1810) * 100}%`,
      '100%',
    ]);
    const bars = [...group().querySelectorAll('[aria-hidden="true"] > div')];
    expect(
      bars.map(({ className }) => className.includes('bg-foreground')),
    ).toEqual([true, false, false]);
    expect(
      within(group())
        .getAllByRole('row')[1]
        ?.querySelector('[aria-hidden="true"]'),
    ).not.toBeNull();
  });

  it('keeps the text in order: figure, estimate, note, then the table', () => {
    show();

    const text = group().textContent ?? '';
    expect(spaced(text)).toContain(`${LATEST}${ESTIMATE_LINE}${WITH_ESTIMATE}`);
    const table = within(group()).getByRole('table', { name: 'Par année' });
    const note = within(group()).getByText(WITH_ESTIMATE);
    expect(
      note.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('shows the figure and says what it counts without an estimate', () => {
    show({ details: withElectricity({ diagnosisEstimate: null }) });

    expect(paragraphs()).toEqual([
      '1 650 kWh',
      'par logement en 2024, en moyenne sur 26 compteurs.',
      WITHOUT_ESTIMATE,
    ]);
    expect(within(group()).queryByText(/Estimation des DPE/)).toBeNull();
  });

  it('shows an old single year, with one meter, without a table', () => {
    show({
      details: withElectricity({
        years: [{ year: 2019, meterCount: 1, perDwelling: 980 }],
      }),
    });

    expect(paragraphs().slice(0, 2)).toEqual([
      '980 kWh',
      'par logement en 2019, en moyenne sur 1 compteur.',
    ]);
    expect(within(group()).queryByRole('table')).toBeNull();
  });

  it('says the figures cover a group of attached buildings, before the figure', () => {
    show({ details: withElectricity({}, 3) });

    const callout = within(group()).getByText(
      'Ces informations portent sur un ensemble de 3 bâtiments accolés.',
    );
    const figure = within(group()).getByText('1 650 kWh', { selector: 'p' });
    expect(
      callout.compareDocumentPosition(figure) &
        Node.DOCUMENT_POSITION_FOLLOWING,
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
    expect(paragraphs()).toHaveLength(5);
  });
});

describe('BuildingElectricity on the dwelling sheet', () => {
  afterEach(() => {
    cleanup();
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
      ).getByText(/par logement en 2024, en moyenne sur 26 compteurs/),
    ).toBeDefined();
  });
});
