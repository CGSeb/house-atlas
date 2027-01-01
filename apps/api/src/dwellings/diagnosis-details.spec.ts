import { type DetailRow, diagnosisDetails } from './diagnosis-details.js';

const blank: DetailRow = {
  insulationOverall: null,
  insulationWalls: null,
  insulationRoof: null,
  insulationFloor: null,
  insulationWindows: null,
  heatingEnergy: null,
  heatingSystem: null,
  hotWaterEnergy: null,
  ventilation: null,
  airConditioning: null,
  summerComfort: null,
  primaryEnergyPerM2: null,
  annualCost: null,
};

describe('diagnosisDetails', () => {
  it('gives null for a stored code the contract does not know', () => {
    const details = diagnosisDetails(
      {
        ...blank,
        insulationWalls: 'excellent',
        heatingEnergy: 'hydrogen',
        heatingSystem: 'shared',
        ventilation: 'chimney',
        summerComfort: 'perfect',
      },
      'maison',
    );
    expect(details.insulation.walls).toBeNull();
    expect(details.heating).toEqual({ energy: null, system: null });
    expect(details.ventilation).toBeNull();
    expect(details.summerComfort).toBeNull();
  });

  it('keeps a consumption of 2 000 and drops one above, with its cost', () => {
    const at = diagnosisDetails(
      { ...blank, primaryEnergyPerM2: 2000, annualCost: 12_345 },
      'maison',
    );
    const above = diagnosisDetails(
      { ...blank, primaryEnergyPerM2: 2000.4, annualCost: 12_345 },
      'maison',
    );
    expect([at.primaryEnergyPerSquareMeter, at.annualCost]).toEqual([
      2000, 12_350,
    ]);
    expect([above.primaryEnergyPerSquareMeter, above.annualCost]).toEqual([
      null,
      null,
    ]);
  });

  it('drops a cost that is zero or negative, and every cost of a building DPE', () => {
    const consumption = { ...blank, primaryEnergyPerM2: 150 };
    expect(
      diagnosisDetails({ ...consumption, annualCost: -20 }, 'maison')
        .annualCost,
    ).toBeNull();
    expect(
      diagnosisDetails({ ...consumption, annualCost: 0 }, 'appartement')
        .annualCost,
    ).toBeNull();
    expect(
      diagnosisDetails({ ...consumption, annualCost: 30_000 }, 'immeuble')
        .annualCost,
    ).toBeNull();
  });
});
