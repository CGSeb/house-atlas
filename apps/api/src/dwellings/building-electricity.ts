import type { BuildingElectricity } from '@house-atlas/shared';
import { byText, withoutDuplicates } from './collective.js';

export interface ElectricityYearRow {
  year: number;
  meterCount: number;
  consumption: number;
}

export interface ElectricityDiagnosisRow {
  id: string;
  issuedOn: string | null;
  energyLabel: string | null;
  livingArea: number | null;
  buildingType: string | null;
  buildingDiagnosisId: string | null;
  isNew: boolean;
  heatingEnergy: string | null;
  heatingSystem: string | null;
  hotWaterEnergy: string | null;
  finalEnergy: number | null;
}

const ENERGY_STEP = 10;

const MIN_DIAGNOSES = 3;

const COLLECTIVE_TYPES: readonly (string | null)[] = [
  'appartement',
  'immeuble',
];

const SHARED_HEATING_SYSTEMS: readonly (string | null)[] = [
  'collective',
  'mixed',
];

const ELECTRICITY = 'electricity';

const toStep = (value: number): number =>
  Math.round(value / ENERGY_STEP) * ENERGY_STEP;

export const electricityYear = ({
  year,
  meterCount,
  consumption,
}: ElectricityYearRow): BuildingElectricity['years'][number] => ({
  year,
  meterCount: Math.round(meterCount),
  perDwelling: toStep(consumption / meterCount),
});

const isOtherEnergy = (energy: string | null): boolean =>
  energy !== null && energy !== ELECTRICITY;

const preventsComparison = (row: ElectricityDiagnosisRow): boolean =>
  COLLECTIVE_TYPES.includes(row.buildingType) &&
  (isOtherEnergy(row.heatingEnergy) ||
    isOtherEnergy(row.hotWaterEnergy) ||
    SHARED_HEATING_SYSTEMS.includes(row.heatingSystem));

const isAllElectric = (row: ElectricityDiagnosisRow): boolean =>
  !row.isNew &&
  row.heatingEnergy === ELECTRICITY &&
  row.hotWaterEnergy === ELECTRICITY &&
  row.heatingSystem === 'individual';

const isOwnApartment = (row: ElectricityDiagnosisRow): boolean =>
  row.buildingType === 'appartement' && row.buildingDiagnosisId === null;

export function diagnosisEstimate(
  rows: readonly ElectricityDiagnosisRow[],
): BuildingElectricity['diagnosisEstimate'] {
  if (rows.some(preventsComparison)) return null;
  const retained = withoutDuplicates(
    rows
      .filter(isOwnApartment)
      .toSorted((left, right) => byText(left.id, right.id)),
  );
  const energies = retained
    .filter(isAllElectric)
    .flatMap(({ finalEnergy }) => (finalEnergy === null ? [] : [finalEnergy]));
  if (energies.length < MIN_DIAGNOSES) return null;
  const total = energies.reduce((sum, energy) => sum + energy, 0);
  return {
    perDwelling: toStep(total / energies.length),
    diagnosisCount: energies.length,
  };
}
