import {
  DIAGNOSIS_ENERGIES,
  type DiagnosisDetails,
  HEATING_SYSTEMS,
  INSULATION_QUALITIES,
  SUMMER_COMFORTS,
  VENTILATIONS,
} from '@house-atlas/shared';
import { energyDiagnosis } from '../db/schema.js';

export const DETAIL_COLUMNS = {
  insulationOverall: energyDiagnosis.insulationOverall,
  insulationWalls: energyDiagnosis.insulationWalls,
  insulationRoof: energyDiagnosis.insulationRoof,
  insulationFloor: energyDiagnosis.insulationFloor,
  insulationWindows: energyDiagnosis.insulationWindows,
  heatingEnergy: energyDiagnosis.heatingEnergy,
  heatingSystem: energyDiagnosis.heatingSystem,
  hotWaterEnergy: energyDiagnosis.hotWaterEnergy,
  ventilation: energyDiagnosis.ventilation,
  airConditioning: energyDiagnosis.airConditioning,
  summerComfort: energyDiagnosis.summerComfort,
  primaryEnergyPerM2: energyDiagnosis.primaryEnergyPerM2,
  annualCost: energyDiagnosis.annualCost,
};

export type DetailRow = Pick<
  typeof energyDiagnosis.$inferSelect,
  keyof typeof DETAIL_COLUMNS
>;

const MAX_PRIMARY_ENERGY = 2000;

const COST_STEP = 10;

const oneOf = <T extends string>(
  codes: readonly T[],
  value: string | null,
): T | null => codes.find((code) => code === value) ?? null;

const quality = (
  value: string | null,
): DiagnosisDetails['insulation']['walls'] =>
  oneOf(INSULATION_QUALITIES, value);

const energy = (value: string | null): DiagnosisDetails['hotWaterEnergy'] =>
  oneOf(DIAGNOSIS_ENERGIES, value);

const plausibleConsumption = (value: number | null): number | null =>
  value !== null && value > 0 && value <= MAX_PRIMARY_ENERGY ? value : null;

function annualCost(
  row: DetailRow,
  buildingType: string | null,
): number | null {
  if (buildingType === 'immeuble') return null;
  if (plausibleConsumption(row.primaryEnergyPerM2) === null) return null;
  if (row.annualCost === null || row.annualCost <= 0) return null;
  const rounded = Math.round(row.annualCost / COST_STEP) * COST_STEP;
  return rounded === 0 ? null : rounded;
}

export function diagnosisDetails(
  row: DetailRow,
  buildingType: string | null,
): DiagnosisDetails {
  const consumption = plausibleConsumption(row.primaryEnergyPerM2);
  return {
    insulation: {
      overall: quality(row.insulationOverall),
      walls: quality(row.insulationWalls),
      roof: quality(row.insulationRoof),
      floor: quality(row.insulationFloor),
      windows: quality(row.insulationWindows),
    },
    heating: {
      energy: energy(row.heatingEnergy),
      system: oneOf(HEATING_SYSTEMS, row.heatingSystem),
    },
    hotWaterEnergy: energy(row.hotWaterEnergy),
    ventilation: oneOf(VENTILATIONS, row.ventilation),
    airConditioning: row.airConditioning,
    summerComfort: oneOf(SUMMER_COMFORTS, row.summerComfort),
    primaryEnergyPerSquareMeter:
      consumption === null ? null : Math.round(consumption),
    annualCost: annualCost(row, buildingType),
  };
}
