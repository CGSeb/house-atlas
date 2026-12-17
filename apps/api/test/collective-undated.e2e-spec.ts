import {
  type CollectiveApp,
  type DiagnosisInsert,
  NO_DETAILS,
  apartmentLabels,
  dpe,
  startCollectiveApp,
} from './collective-app.js';

const UNDATED_CANDIDATE = '31555_0003_00001';
const UNDATED_COPIES = '31555_0003_00002';
const ALL_UNDATED = '31555_0003_00003';
const OTHER = '31555_0003_00099';

const building = (
  id: string,
  addressId: string,
  issuedOn: string | null,
  [energyLabel, climateLabel]: [string, string],
): DiagnosisInsert =>
  dpe(id, {
    buildingType: 'immeuble',
    addressId,
    issuedOn,
    energyLabel,
    climateLabel,
  });

const copy = (
  id: string,
  addressId: string,
  buildingDiagnosisId: string,
  fields: Partial<DiagnosisInsert>,
): DiagnosisInsert =>
  dpe(id, { addressId, buildingDiagnosisId, livingArea: 50, ...fields });

describe('GET /dwellings/:addressId collective diagnoses without a date (e2e, real PostGIS)', () => {
  let app: CollectiveApp;

  beforeAll(async () => {
    app = await startCollectiveApp({
      addresses: [UNDATED_CANDIDATE, UNDATED_COPIES, ALL_UNDATED].map(
        (id, index) => ({ id, rnbId: `RNBUNDATED0${index}` }),
      ),
      diagnoses: [
        building('P1', UNDATED_CANDIDATE, null, ['A', 'A']),
        building('P2', UNDATED_CANDIDATE, '2015-06-01', ['F', 'G']),
        building('Q1', OTHER, '2020-03-01', ['A', 'A']),
        building('Q2', OTHER, '2018-03-01', ['E', 'E']),
        copy('Q1-1', UNDATED_COPIES, 'Q1', { issuedOn: null }),
        copy('Q1-2', UNDATED_COPIES, 'Q1', { issuedOn: null }),
        copy('Q2-1', UNDATED_COPIES, 'Q2', {
          issuedOn: '2018-03-01',
          energyLabel: 'E',
        }),
        building('R1', OTHER, '2021-01-01', ['C', 'C']),
        building('R2', OTHER, '2022-01-01', ['B', 'C']),
        copy('R1-1', ALL_UNDATED, 'R1', { issuedOn: null, energyLabel: 'C' }),
        copy('R2-1', ALL_UNDATED, 'R2', { issuedOn: null, energyLabel: 'B' }),
      ],
    });
  });

  afterAll(async () => {
    await app.close();
  });

  const collectiveOf = async (addressId: string) =>
    (await app.dwellingOf(addressId)).collective;

  it('ranks an undated building diagnosis after a dated one', async () => {
    expect((await collectiveOf(UNDATED_CANDIDATE))?.buildingDiagnosis).toEqual({
      issuedOn: '2015-06-01',
      energyLabel: 'F',
      climateLabel: 'G',
      details: NO_DETAILS,
    });
  });

  it('dates the latest campaign by its dated copies, before undated ones', async () => {
    expect(await collectiveOf(UNDATED_COPIES)).toEqual({
      buildingDiagnosis: {
        issuedOn: '2018-03-01',
        energyLabel: 'E',
        climateLabel: 'E',
        details: NO_DETAILS,
      },
      apartmentAreas: { min: 50, max: 50, count: 1 },
      apartmentLabels: apartmentLabels(1, { E: 1 }, { D: 1 }),
      latestApartmentDiagnosis: null,
    });
  });

  it('keeps every building of undated copies in the latest campaign', async () => {
    expect(await collectiveOf(ALL_UNDATED)).toEqual({
      buildingDiagnosis: {
        issuedOn: '2022-01-01',
        energyLabel: 'B',
        climateLabel: 'C',
        details: NO_DETAILS,
      },
      apartmentAreas: { min: 50, max: 50, count: 2 },
      apartmentLabels: apartmentLabels(2, { B: 1, C: 1 }, { D: 2 }),
      latestApartmentDiagnosis: null,
    });
  });
});
