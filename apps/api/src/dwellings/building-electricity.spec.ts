import {
  type ElectricityDiagnosisRow,
  diagnosisEstimate,
  electricityYear,
} from './building-electricity.js';

let next = 0;

const apartment = (
  row: Partial<ElectricityDiagnosisRow> = {},
): ElectricityDiagnosisRow => {
  next += 1;
  return {
    id: `DPE${String(next).padStart(3, '0')}`,
    issuedOn: `2024-01-${String((next % 28) + 1).padStart(2, '0')}`,
    energyLabel: 'E',
    livingArea: 40 + next,
    buildingType: 'appartement',
    buildingDiagnosisId: null,
    isNew: false,
    heatingEnergy: 'electricity',
    heatingSystem: 'individual',
    hotWaterEnergy: 'electricity',
    finalEnergy: 4000,
    ...row,
  };
};

const electric = (...energies: number[]): ElectricityDiagnosisRow[] =>
  energies.map((finalEnergy) => apartment({ finalEnergy }));

describe('electricityYear', () => {
  it('rounds the meters to the unit and the consumption per dwelling to the ten, a half up', () => {
    expect(
      electricityYear({ year: 2023, meterCount: 10.5, consumption: 17_325 }),
    ).toEqual({ year: 2023, meterCount: 11, perDwelling: 1650 });
    expect(
      electricityYear({ year: 2022, meterCount: 10, consumption: 16_450 }),
    ).toEqual({ year: 2022, meterCount: 10, perDwelling: 1650 });
  });
});

describe('diagnosisEstimate', () => {
  it('averages the final energy of three all electric apartments', () => {
    expect(diagnosisEstimate(electric(3000, 4000, 5015))).toEqual({
      perDwelling: 4010,
      diagnosisCount: 3,
    });
  });

  it('gives nothing under three diagnoses', () => {
    expect(diagnosisEstimate(electric(3000, 4000))).toBeNull();
    expect(
      diagnosisEstimate([
        ...electric(3000, 4000),
        apartment({ finalEnergy: null }),
      ]),
    ).toBeNull();
  });

  it('leaves out the apartments that are not all electric with an individual heating', () => {
    expect(
      diagnosisEstimate([
        ...electric(3000, 4000, 5000),
        apartment({ heatingEnergy: null, finalEnergy: 90_000 }),
        apartment({ hotWaterEnergy: null, finalEnergy: 90_000 }),
        apartment({ heatingSystem: null, finalEnergy: 90_000 }),
        apartment({ isNew: true, finalEnergy: 90_000 }),
      ]),
    ).toEqual({ perDwelling: 4000, diagnosisCount: 3 });
  });

  it.each([
    ['a gas heating', { heatingEnergy: 'gas' }],
    ['a heat network for hot water', { hotWaterEnergy: 'heatNetwork' }],
    ['a collective heating', { heatingSystem: 'collective' }],
    ['a mixed heating', { heatingSystem: 'mixed' }],
    [
      'a building diagnosis',
      { buildingType: 'immeuble', heatingEnergy: 'gas' },
    ],
    ['a copy', { buildingDiagnosisId: 'DPE-BUILDING', hotWaterEnergy: 'gas' }],
    ['a new dwelling', { isNew: true, heatingSystem: 'collective' }],
  ])('refuses the comparison for %s', (_case, row) => {
    expect(
      diagnosisEstimate([...electric(3000, 4000, 5000), apartment(row)]),
    ).toBeNull();
  });

  it('lets a house or an empty information compare', () => {
    expect(
      diagnosisEstimate([
        ...electric(3000, 4000, 5000),
        apartment({ buildingType: 'maison', heatingEnergy: 'gas' }),
        apartment({
          heatingEnergy: null,
          hotWaterEnergy: null,
          heatingSystem: null,
        }),
      ]),
    ).toEqual({ perDwelling: 4000, diagnosisCount: 3 });
  });

  it('counts identical diagnoses of a day once, with the one of the smallest id, and never a copy', () => {
    const twin = {
      issuedOn: '2023-05-02',
      livingArea: 51.04,
      energyLabel: 'D',
    };
    expect(
      diagnosisEstimate([
        ...electric(3000, 4000),
        apartment({ ...twin, id: 'DPE902', finalEnergy: 9000 }),
        apartment({
          ...twin,
          id: 'DPE901',
          livingArea: 50.96,
          finalEnergy: 5000,
        }),
        apartment({ buildingDiagnosisId: 'DPE-BUILDING', finalEnergy: 90_000 }),
      ]),
    ).toEqual({ perDwelling: 4000, diagnosisCount: 3 });
  });
});
