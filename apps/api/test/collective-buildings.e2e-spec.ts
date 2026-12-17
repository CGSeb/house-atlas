import {
  type CollectiveApp,
  type DiagnosisInsert,
  NO_DETAILS,
  apartmentLabels,
  dpe,
  startCollectiveApp,
} from './collective-app.js';

const WITH_COPIES = '31555_0002_00001';
const ELSEWHERE_BUILDING = '31555_0002_00002';
const MISSING_BUILDING = '31555_0002_00003';
const SUCCESSIVE = '31555_0002_00004';
const DISTINCT = '31555_0002_00005';
const ALIKE = '31555_0002_00006';
const HOUSE_LINKED = '31555_0002_00007';
const OLDER_RETAINED = '31555_0002_00008';
const SAME_DAY = '31555_0002_00009';
const OTHER = '31555_0002_00099';

const building = (
  id: string,
  addressId: string,
  issuedOn: string,
  [energyLabel, climateLabel]: [string, string],
): DiagnosisInsert =>
  dpe(id, {
    buildingType: 'immeuble',
    addressId,
    issuedOn,
    energyLabel,
    climateLabel,
    livingArea: 900,
  });

const copy = (
  id: string,
  addressId: string,
  buildingDiagnosisId: string,
  fields: Partial<DiagnosisInsert> = {},
): DiagnosisInsert =>
  dpe(id, {
    addressId,
    buildingDiagnosisId,
    issuedOn: '2023-10-03',
    ...fields,
  });

const copies = (
  prefix: string,
  addressId: string,
  buildingId: string,
  count: number,
) =>
  Array.from({ length: count }, (_, index) =>
    copy(`${prefix}${index}`, addressId, buildingId),
  );

describe('GET /dwellings/:addressId collective building diagnoses (e2e, real PostGIS)', () => {
  let app: CollectiveApp;

  beforeAll(async () => {
    app = await startCollectiveApp({
      addresses: [
        WITH_COPIES,
        ELSEWHERE_BUILDING,
        MISSING_BUILDING,
        SUCCESSIVE,
        DISTINCT,
        ALIKE,
        HOUSE_LINKED,
        OLDER_RETAINED,
        SAME_DAY,
      ].map((id, index) => ({ id, rnbId: `RNBCOPY0000${index}` })),
      diagnoses: [
        building('I1', WITH_COPIES, '2024-05-10', ['C', 'C']),
        copy('I1-1', WITH_COPIES, 'I1', {
          issuedOn: '2024-05-10',
          energyLabel: 'B',
          climateLabel: 'B',
          livingArea: 9,
        }),
        copy('I1-2', WITH_COPIES, 'I1', {
          issuedOn: '2024-05-10',
          energyLabel: 'B',
          climateLabel: 'C',
          livingArea: 1000,
        }),
        copy('I1-3', WITH_COPIES, 'I1', {
          issuedOn: '2024-05-10',
          energyLabel: 'C',
          climateLabel: 'C',
          livingArea: 45.3,
        }),
        copy('I1-4', WITH_COPIES, 'I1', {
          issuedOn: '2024-05-10',
          energyLabel: 'C',
          climateLabel: 'D',
          livingArea: 8.9,
        }),
        building('I2', OTHER, '2023-08-20', ['E', 'F']),
        copy('I2-1', ELSEWHERE_BUILDING, 'I2', { livingArea: 40 }),
        copy('I2-2', ELSEWHERE_BUILDING, 'I2', { livingArea: 50 }),
        ...copies('I3-', MISSING_BUILDING, 'I3', 3),
        building('J1', OTHER, '2019-12-01', ['F', 'F']),
        building('J2', OTHER, '2022-02-15', ['B', 'C']),
        copy('J1-1', SUCCESSIVE, 'J1', { issuedOn: '2020-01-10' }),
        copy('J1-2', SUCCESSIVE, 'J1', { issuedOn: '2020-01-12' }),
        copy('J2-1', SUCCESSIVE, 'J2', {
          issuedOn: '2022-03-01',
          energyLabel: 'B',
        }),
        copy('J2-2', SUCCESSIVE, 'J2', {
          issuedOn: '2022-03-05',
          energyLabel: 'C',
        }),
        copy('J2-3', SUCCESSIVE, 'J2', {
          issuedOn: '2022-03-02',
          energyLabel: 'C',
        }),
        building('K1', OTHER, '2023-10-03', ['C', 'C']),
        building('K2', OTHER, '2023-10-03', ['D', 'D']),
        ...copies('K1-', DISTINCT, 'K1', 2),
        ...copies('K2-', DISTINCT, 'K2', 3),
        building('L1', OTHER, '2023-10-03', ['C', 'B']),
        building('L2', OTHER, '2023-10-03', ['C', 'B']),
        ...copies('L1-', ALIKE, 'L1', 1),
        ...copies('L2-', ALIKE, 'L2', 1),
        dpe('M1', {
          buildingType: 'maison',
          addressId: OTHER,
          energyLabel: 'A',
        }),
        ...copies('M1-', HOUSE_LINKED, 'M1', 2),
        building('N0', OLDER_RETAINED, '2019-01-01', ['G', 'G']),
        building('N1', OTHER, '2023-04-01', ['B', 'B']),
        copy('N1-1', OLDER_RETAINED, 'N1', { issuedOn: '2023-04-02' }),
        building('P1', SAME_DAY, '2023-06-06', ['D', 'D']),
        building('P2', SAME_DAY, '2023-06-06', ['D', 'E']),
      ],
    });
  });

  afterAll(async () => {
    await app.close();
  });

  const collectiveOf = async (addressId: string) =>
    (await app.dwellingOf(addressId)).collective;

  it('gives the building diagnosis and counts each copy with its own label', async () => {
    expect(await collectiveOf(WITH_COPIES)).toEqual({
      buildingDiagnosis: {
        issuedOn: '2024-05-10',
        energyLabel: 'C',
        climateLabel: 'C',
        details: NO_DETAILS,
      },
      apartmentAreas: { min: 9, max: 1000, count: 3 },
      apartmentLabels: apartmentLabels(4, { B: 2, C: 2 }, { B: 1, C: 2, D: 1 }),
      latestApartmentDiagnosis: null,
    });
  });

  it('finds the building diagnosis of the copies by its number on another address', async () => {
    expect(await collectiveOf(ELSEWHERE_BUILDING)).toEqual({
      buildingDiagnosis: {
        issuedOn: '2023-08-20',
        energyLabel: 'E',
        climateLabel: 'F',
        details: NO_DETAILS,
      },
      apartmentAreas: { min: 40, max: 50, count: 2 },
      apartmentLabels: apartmentLabels(2, { D: 2 }, { D: 2 }),
      latestApartmentDiagnosis: null,
    });
  });

  it('counts the copies of a building diagnosis that is not loaded', async () => {
    expect(await collectiveOf(MISSING_BUILDING)).toEqual({
      buildingDiagnosis: null,
      apartmentAreas: { min: 50, max: 50, count: 3 },
      apartmentLabels: apartmentLabels(3, { D: 3 }, { D: 3 }),
      latestApartmentDiagnosis: null,
    });
  });

  it('keeps only the latest campaign, dated by its latest copy', async () => {
    expect(await collectiveOf(SUCCESSIVE)).toEqual({
      buildingDiagnosis: {
        issuedOn: '2022-02-15',
        energyLabel: 'B',
        climateLabel: 'C',
        details: NO_DETAILS,
      },
      apartmentAreas: { min: 50, max: 50, count: 3 },
      apartmentLabels: apartmentLabels(3, { B: 1, C: 2 }, { D: 3 }),
      latestApartmentDiagnosis: null,
    });
  });

  it('counts every building of the campaign and has no building diagnosis when their labels differ', async () => {
    expect(await collectiveOf(DISTINCT)).toEqual({
      buildingDiagnosis: null,
      apartmentAreas: { min: 50, max: 50, count: 5 },
      apartmentLabels: apartmentLabels(5, { D: 5 }, { D: 5 }),
      latestApartmentDiagnosis: null,
    });
  });

  it('gives the building diagnosis when the buildings of the campaign share their labels', async () => {
    expect((await collectiveOf(ALIKE))?.buildingDiagnosis).toEqual({
      issuedOn: '2023-10-03',
      energyLabel: 'C',
      climateLabel: 'B',
      details: NO_DETAILS,
    });
  });

  it('never takes a house diagnosis as the building diagnosis', async () => {
    expect(await collectiveOf(HOUSE_LINKED)).toEqual({
      buildingDiagnosis: null,
      apartmentAreas: { min: 50, max: 50, count: 2 },
      apartmentLabels: apartmentLabels(2, { D: 2 }, { D: 2 }),
      latestApartmentDiagnosis: null,
    });
  });

  it('prefers the most recent building diagnosis over an older retained one', async () => {
    expect((await collectiveOf(OLDER_RETAINED))?.buildingDiagnosis).toEqual({
      issuedOn: '2023-04-01',
      energyLabel: 'B',
      climateLabel: 'B',
      details: NO_DETAILS,
    });
  });

  it('has no building diagnosis when two of the same day differ, and no apartments', async () => {
    expect(await collectiveOf(SAME_DAY)).toEqual({
      buildingDiagnosis: null,
      apartmentAreas: null,
      apartmentLabels: apartmentLabels(0, {}, {}),
      latestApartmentDiagnosis: null,
    });
  });
});
