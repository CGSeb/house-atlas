import type { Dwelling } from '@house-atlas/shared';
import type { DiagnosisInsert } from './collective-app.js';
import {
  type ElectricityApp,
  type ElectricityGroup,
  electricDpe,
  startElectricityApp,
} from './electricity-app.js';

const ONE_YEAR = [{ year: 2024, meterCount: 20, consumption: 40_000 }];

const group = (
  id: string,
  fields: Partial<ElectricityGroup> = {},
): ElectricityGroup => ({
  id,
  buildings: [{ rnbId: `${id}-1`, addressIds: [`${id}_a1`] }],
  years: ONE_YEAR,
  ...fields,
});

const onBuilding = (
  id: string,
  count: number,
  fields: Partial<DiagnosisInsert> = {},
): DiagnosisInsert[] =>
  Array.from({ length: count }, (_, index) =>
    electricDpe(`${id}-dpe${index}`, {
      rnbId: `${id}-1`,
      finalEnergy: 3000 + 1000 * index,
      ...fields,
    }),
  );

const GROUPS: ElectricityGroup[] = [
  group('years', {
    years: [
      { year: 2021, meterCount: 12, consumption: 18_060 },
      { year: 2024, meterCount: 26.4, consumption: 42_779.5 },
      { year: 2022, meterCount: 10.5, consumption: 17_325 },
    ],
  }),
  group('three'),
  group('two'),
  group('gas'),
  group('shared'),
  group('copies'),
  group('building_gas'),
  group('copy_gas'),
  group('address', {
    buildings: [
      { rnbId: 'address-1', addressIds: ['address_a1', 'address_a2', 'both'] },
    ],
  }),
  group('neighbour', {
    buildings: [{ rnbId: 'neighbour-1', addressIds: ['neighbour_a1', 'both'] }],
  }),
  group('pair', {
    buildings: [
      { rnbId: 'pair-1', addressIds: ['pair_a1'] },
      { rnbId: 'pair-2', addressIds: ['pair_a2'] },
    ],
  }),
  group('house', { usage: 'Résidentiel individuel' }),
  group('empty', { years: [] }),
];

const TWIN = { issuedOn: '2023-05-02', livingArea: 51.04, energyLabel: 'D' };

const DIAGNOSES: DiagnosisInsert[] = [
  ...onBuilding('three', 3),
  ...onBuilding('two', 2),
  ...onBuilding('gas', 3),
  electricDpe('gas-heating', { rnbId: 'gas-1', heatingEnergy: 'gas' }),
  ...onBuilding('shared', 3),
  electricDpe('shared-heating', {
    rnbId: 'shared-1',
    heatingSystem: 'collective',
  }),
  ...onBuilding('copies', 2),
  electricDpe('copies-building', {
    rnbId: 'copies-1',
    buildingType: 'immeuble',
  }),
  electricDpe('copies-copy1', {
    rnbId: 'copies-1',
    buildingDiagnosisId: 'copies-building',
    finalEnergy: 90_000,
  }),
  electricDpe('copies-copy2', {
    rnbId: 'copies-1',
    buildingDiagnosisId: 'copies-building',
    finalEnergy: 90_000,
  }),
  electricDpe('copies-twin2', {
    rnbId: 'copies-1',
    ...TWIN,
    finalEnergy: 9000,
  }),
  electricDpe('copies-twin1', {
    rnbId: 'copies-1',
    ...TWIN,
    livingArea: 50.96,
    finalEnergy: 5000,
  }),
  ...onBuilding('building_gas', 3),
  electricDpe('building_gas-whole', {
    rnbId: 'building_gas-1',
    buildingType: 'immeuble',
    heatingEnergy: 'gas',
  }),
  ...onBuilding('copy_gas', 3),
  electricDpe('copy_gas-copy', {
    rnbId: 'copy_gas-1',
    buildingDiagnosisId: 'copy_gas-whole',
    hotWaterEnergy: 'gas',
  }),
  ...onBuilding('address', 2),
  electricDpe('address-only', { addressId: 'address_a2', finalEnergy: 5000 }),
  electricDpe('address-shared', {
    addressId: 'both',
    heatingEnergy: 'gas',
    finalEnergy: 90_000,
  }),
  electricDpe('pair-dpe1', { rnbId: 'pair-1', finalEnergy: 3000 }),
  electricDpe('pair-dpe2', { rnbId: 'pair-1', finalEnergy: 4000 }),
  electricDpe('pair-dpe3', { rnbId: 'pair-2', finalEnergy: 5000 }),
  ...onBuilding('house', 3),
];

describe('GET /dwellings/:addressId building electricity (e2e, real PostGIS)', () => {
  let app: ElectricityApp;

  beforeAll(async () => {
    app = await startElectricityApp({ groups: GROUPS, diagnoses: DIAGNOSES });
  });

  afterAll(async () => {
    await app.close();
  });

  const electricityOf = async (
    id: string,
  ): Promise<NonNullable<Dwelling['buildingDetails']>['electricity']> => {
    const dwelling = await app.dwellingOf(`${id}_a1`);
    expect(dwelling.buildingDetails).not.toBeNull();
    return dwelling.buildingDetails?.electricity ?? null;
  };

  const estimateOf = async (id: string) =>
    (await electricityOf(id))?.diagnosisEstimate;

  it('gives each stored year, the most recent first, rounded', async () => {
    expect(await electricityOf('years')).toEqual({
      years: [
        { year: 2024, meterCount: 26, perDwelling: 1620 },
        { year: 2022, meterCount: 11, perDwelling: 1650 },
        { year: 2021, meterCount: 12, perDwelling: 1510 },
      ],
      diagnosisEstimate: null,
    });
  });

  it('compares an all electric building from three diagnoses, not two', async () => {
    expect(await estimateOf('three')).toEqual({
      perDwelling: 4000,
      diagnosisCount: 3,
    });
    expect(await estimateOf('two')).toBeNull();
  });

  it('does not compare a building with a gas or a collective heating', async () => {
    expect(await estimateOf('gas')).toBeNull();
    expect(await estimateOf('shared')).toBeNull();
  });

  it('leaves out the copies of a building diagnosis and counts identical ones once', async () => {
    expect(await estimateOf('copies')).toEqual({
      perDwelling: 4000,
      diagnosisCount: 3,
    });
  });

  it('does not compare when a building diagnosis or a copy uses gas', async () => {
    expect(await estimateOf('building_gas')).toBeNull();
    expect(await estimateOf('copy_gas')).toBeNull();
  });

  it('counts a diagnosis known by its address only when the address is the group’s alone', async () => {
    expect(await estimateOf('address')).toEqual({
      perDwelling: 4000,
      diagnosisCount: 3,
    });
  });

  it('counts the diagnoses of every building of the group together', async () => {
    expect(await estimateOf('pair')).toEqual({
      perDwelling: 4000,
      diagnosisCount: 3,
    });
  });

  it('gives no electricity for a house, or for a building without any year', async () => {
    expect(await electricityOf('house')).toBeNull();
    expect(await electricityOf('empty')).toBeNull();
  });
});
