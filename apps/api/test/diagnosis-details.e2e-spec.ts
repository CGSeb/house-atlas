import type { DiagnosisDetails } from '@house-atlas/shared';
import {
  type CollectiveApp,
  type DiagnosisInsert,
  NO_DETAILS,
  dpe,
  startCollectiveApp,
} from './collective-app.js';

const HOUSE = '31555_0004_00001';
const NEW_HOUSE = '31555_0004_00002';
const BLANK_HOUSE = '31555_0004_00003';
const BUILDING = '31555_0004_00004';
const COPIED_BUILDING = '31555_0004_00005';
const COST_805 = '31555_0004_00006';
const COST_3 = '31555_0004_00007';
const CONSUMPTION_2500 = '31555_0004_00008';
const ELSEWHERE = '31555_0004_00099';

const filled: Partial<DiagnosisInsert> = {
  insulationOverall: 'average',
  insulationWalls: 'insufficient',
  insulationRoof: 'veryGood',
  insulationFloor: 'good',
  insulationWindows: 'average',
  heatingEnergy: 'heatNetwork',
  heatingSystem: 'collective',
  hotWaterEnergy: 'electricity',
  ventilation: 'mechanicalSingleFlow',
  airConditioning: false,
  summerComfort: 'insufficient',
  primaryEnergyPerM2: 142.2,
  annualCost: 4321,
};

const filledDetails: DiagnosisDetails = {
  insulation: {
    overall: 'average',
    walls: 'insufficient',
    roof: 'veryGood',
    floor: 'good',
    windows: 'average',
  },
  heating: { energy: 'heatNetwork', system: 'collective' },
  hotWaterEnergy: 'electricity',
  ventilation: 'mechanicalSingleFlow',
  airConditioning: false,
  summerComfort: 'insufficient',
  primaryEnergyPerSquareMeter: 142,
  annualCost: 4320,
};

const house = (
  id: string,
  addressId: string,
  fields: Partial<DiagnosisInsert>,
): DiagnosisInsert => dpe(id, { buildingType: 'maison', addressId, ...fields });

describe('GET /dwellings/:addressId diagnosis details (e2e, real PostGIS)', () => {
  let app: CollectiveApp;

  beforeAll(async () => {
    app = await startCollectiveApp({
      addresses: [
        HOUSE,
        NEW_HOUSE,
        BLANK_HOUSE,
        BUILDING,
        COPIED_BUILDING,
        COST_805,
        COST_3,
        CONSUMPTION_2500,
      ].map((id, index) => ({ id, rnbId: `RNBDETAIL0${index}` })),
      diagnoses: [
        house('H1', HOUSE, {
          insulationOverall: 'good',
          insulationWalls: 'veryGood',
          insulationRoof: 'insufficient',
          insulationFloor: 'average',
          insulationWindows: 'good',
          heatingEnergy: 'wood',
          hotWaterEnergy: 'electricity',
          ventilation: 'mechanicalDoubleFlow',
          airConditioning: true,
          summerComfort: 'good',
          primaryEnergyPerM2: 187.5,
          annualCost: 1524.9,
        }),
        house('N1', NEW_HOUSE, {
          isNew: true,
          insulationOverall: 'veryGood',
          heatingEnergy: 'electricity',
          hotWaterEnergy: null,
          ventilation: 'mechanicalSingleFlow',
          airConditioning: null,
          summerComfort: 'average',
          primaryEnergyPerM2: 62.4,
          annualCost: 655,
        }),
        house('E1', BLANK_HOUSE, {}),
        dpe('B1', {
          ...filled,
          buildingType: 'immeuble',
          addressId: BUILDING,
          issuedOn: '2023-01-10',
          livingArea: 1200,
        }),
        dpe('A1', {
          ...filled,
          addressId: BUILDING,
          issuedOn: '2024-06-01',
          heatingSystem: 'individual',
          heatingEnergy: 'gas',
          annualCost: 805,
        }),
        dpe('C0', {
          ...filled,
          buildingType: 'immeuble',
          addressId: ELSEWHERE,
          issuedOn: '2023-05-02',
          livingArea: 2000,
        }),
        dpe('C1', {
          addressId: COPIED_BUILDING,
          buildingDiagnosisId: 'C0',
          issuedOn: '2023-05-02',
          ventilation: 'windowsOnly',
          heatingEnergy: 'fuelOil',
          annualCost: 990,
          primaryEnergyPerM2: 300,
        }),
        house('P1', COST_805, { primaryEnergyPerM2: 120, annualCost: 805 }),
        house('P2', COST_3, { primaryEnergyPerM2: 120, annualCost: 3 }),
        house('P3', CONSUMPTION_2500, {
          primaryEnergyPerM2: 2500,
          annualCost: 9000,
        }),
      ],
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('describes a house with a complete DPE, consumption and cost rounded', async () => {
    const { diagnosis } = await app.dwellingOf(HOUSE);
    expect(diagnosis?.details).toEqual({
      insulation: {
        overall: 'good',
        walls: 'veryGood',
        roof: 'insufficient',
        floor: 'average',
        windows: 'good',
      },
      heating: { energy: 'wood', system: null },
      hotWaterEnergy: 'electricity',
      ventilation: 'mechanicalDoubleFlow',
      airConditioning: true,
      summerComfort: 'good',
      primaryEnergyPerSquareMeter: 188,
      annualCost: 1520,
    });
  });

  it('leaves the hot water and the air conditioning of a new DPE unknown', async () => {
    const { diagnosis } = await app.dwellingOf(NEW_HOUSE);
    expect(diagnosis?.details).toMatchObject({
      hotWaterEnergy: null,
      airConditioning: null,
      summerComfort: 'average',
      primaryEnergyPerSquareMeter: 62,
      annualCost: 660,
    });
  });

  it('gives every detail as null when the DPE leaves them all empty', async () => {
    const { diagnosis } = await app.dwellingOf(BLANK_HOUSE);
    expect(diagnosis?.details).toEqual(NO_DETAILS);
  });

  it('describes each DPE of a building, without the cost of the building DPE', async () => {
    const { diagnosis, collective } = await app.dwellingOf(BUILDING);
    const apartment: DiagnosisDetails = {
      ...filledDetails,
      heating: { energy: 'gas', system: 'individual' },
      annualCost: 810,
    };
    expect(diagnosis?.details).toEqual(apartment);
    expect(collective?.latestApartmentDiagnosis?.details).toEqual(apartment);
    expect(collective?.buildingDiagnosis).toEqual({
      issuedOn: '2023-01-10',
      energyLabel: 'D',
      climateLabel: 'D',
      details: { ...filledDetails, annualCost: null },
    });
  });

  it('describes the building DPE found through its copies, not a copy', async () => {
    const { collective } = await app.dwellingOf(COPIED_BUILDING);
    expect(collective?.buildingDiagnosis?.details).toEqual({
      ...filledDetails,
      annualCost: null,
    });
  });

  it('rounds a cost to the ten, half up, and drops one that rounds to zero', async () => {
    const [cost805, cost3, consumption2500] = await Promise.all(
      [COST_805, COST_3, CONSUMPTION_2500].map(app.dwellingOf),
    );
    expect(cost805?.diagnosis?.details.annualCost).toBe(810);
    expect(cost3?.diagnosis?.details).toMatchObject({
      primaryEnergyPerSquareMeter: 120,
      annualCost: null,
    });
    expect(consumption2500?.diagnosis?.details).toMatchObject({
      primaryEnergyPerSquareMeter: null,
      annualCost: null,
    });
  });
});
