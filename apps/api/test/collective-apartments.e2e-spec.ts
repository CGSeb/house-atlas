import {
  type CollectiveApp,
  NO_DETAILS,
  apartmentLabels,
  dpe,
  startCollectiveApp,
} from './collective-app.js';

const HOUSE = '31555_0001_00001';
const COLLECTIVE_HOUSE = '31555_0001_00002';
const APARTMENTS = '31555_0001_00003';
const BUILDING_ONLY = '31555_0001_00004';
const EMPTY_COLLECTIVE = '31555_0001_00005';
const ELSEWHERE = '31555_0009_00009';

const apartment = (
  id: string,
  issuedOn: string,
  livingArea: number | null,
  label: string | null,
) =>
  dpe(id, {
    issuedOn,
    livingArea,
    energyLabel: label,
    climateLabel: label,
    addressId: APARTMENTS,
  });

describe('GET /dwellings/:addressId collective apartments (e2e, real PostGIS)', () => {
  let app: CollectiveApp;

  beforeAll(async () => {
    app = await startCollectiveApp({
      addresses: [
        { id: HOUSE, rnbId: 'RNBHOUSE0001', usage: 'Résidentiel individuel' },
        {
          id: COLLECTIVE_HOUSE,
          rnbId: 'RNBCOLL00002',
          usage: 'Résidentiel collectif',
        },
        { id: APARTMENTS },
        { id: BUILDING_ONLY, rnbId: 'RNBBUILD0004' },
        {
          id: EMPTY_COLLECTIVE,
          rnbId: 'RNBCOLL00005',
          usage: 'Résidentiel collectif',
        },
      ],
      diagnoses: [
        dpe('H01', { buildingType: 'maison', addressId: HOUSE }),
        dpe('H02', { buildingType: 'maison', addressId: COLLECTIVE_HOUSE }),
        dpe('H03', { buildingType: null, addressId: COLLECTIVE_HOUSE }),
        apartment('A01', '2024-03-01', 61.5, 'E'),
        apartment('A02', '2024-03-01', 61.54, 'E'),
        apartment('A03', '2024-02-01', null, 'C'),
        apartment('A04', '2024-02-01', null, 'C'),
        apartment('A05', '2024-04-01', 62, null),
        apartment('A06', '2023-06-01', 5, 'D'),
        apartment('A07', '2023-05-01', 1500, 'D'),
        apartment('A08', '2022-01-01', 62.5, 'B'),
        dpe('A09', { buildingType: 'maison', addressId: APARTMENTS }),
        dpe('B01', {
          issuedOn: '2024-06-01',
          energyLabel: 'C',
          climateLabel: 'A',
          livingArea: 55.2,
          isNew: true,
          addressId: ELSEWHERE,
          rnbId: 'RNBBUILD0004',
        }),
        dpe('B02', {
          issuedOn: '2025-01-01',
          energyLabel: null,
          addressId: ELSEWHERE,
          rnbId: 'RNBBUILD0004',
        }),
        dpe('B03', {
          buildingType: 'maison',
          energyLabel: 'G',
          rnbId: 'RNBBUILD0004',
        }),
      ],
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('has no collective view for a house', async () => {
    expect((await app.dwellingOf(HOUSE)).collective).toBeNull();
  });

  it('has none for a collective housing building with only house diagnoses', async () => {
    const dwelling = await app.dwellingOf(COLLECTIVE_HOUSE);

    expect(dwelling.buildingDetails?.usage).toBe('collectiveHousing');
    expect(dwelling.collective).toBeNull();
  });

  it('counts each diagnosed apartment once, and only plausible areas', async () => {
    expect((await app.dwellingOf(APARTMENTS)).collective).toEqual({
      buildingDiagnosis: null,
      apartmentAreas: { min: 62, max: 63, count: 3 },
      apartmentLabels: apartmentLabels(
        6,
        { B: 1, C: 1, D: 2, E: 1 },
        { B: 1, C: 1, D: 2, E: 1 },
      ),
      latestApartmentDiagnosis: {
        issuedOn: '2024-03-01',
        energyLabel: 'E',
        climateLabel: 'E',
        livingArea: 61.5,
        isNew: false,
        scope: 'address',
        details: NO_DETAILS,
      },
    });
  });

  it('keeps the diagnosis shown today and its count of the others', async () => {
    expect((await app.dwellingOf(APARTMENTS)).diagnosis).toEqual(
      expect.objectContaining({ issuedOn: '2024-03-01', othersAtAddress: 8 }),
    );
  });

  it('describes an address without diagnoses through the labelled ones of its building', async () => {
    expect((await app.dwellingOf(BUILDING_ONLY)).collective).toEqual({
      buildingDiagnosis: null,
      apartmentAreas: { min: 55, max: 55, count: 1 },
      apartmentLabels: apartmentLabels(1, { C: 1 }, { A: 1 }),
      latestApartmentDiagnosis: {
        issuedOn: '2024-06-01',
        energyLabel: 'C',
        climateLabel: 'A',
        livingArea: 55.2,
        isNew: true,
        scope: 'building',
        details: NO_DETAILS,
      },
    });
  });

  it('gives an empty view to a collective housing building without diagnoses', async () => {
    expect((await app.dwellingOf(EMPTY_COLLECTIVE)).collective).toEqual({
      buildingDiagnosis: null,
      apartmentAreas: null,
      apartmentLabels: apartmentLabels(0, {}, {}),
      latestApartmentDiagnosis: null,
    });
  });
});
