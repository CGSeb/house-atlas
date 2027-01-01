import type { BuildingHeritage } from '@house-atlas/shared';
import { buildingCharacteristics } from '../db/schema.js';

export const HERITAGE_COLUMNS = {
  isHistoricMonument: buildingCharacteristics.isHistoricMonument,
  inMonumentSurroundings: buildingCharacteristics.inMonumentSurroundings,
  hasPlanHeritage: buildingCharacteristics.hasPlanHeritage,
  historicMonumentName: buildingCharacteristics.historicMonumentName,
  historicMonumentDistance: buildingCharacteristics.historicMonumentDistance,
};

export type HeritageRecord = Pick<
  typeof buildingCharacteristics.$inferSelect,
  keyof typeof HERITAGE_COLUMNS
>;

type MonumentStatus = BuildingHeritage['monumentStatus'];

function monumentStatus(record: HeritageRecord): MonumentStatus {
  if (record.isHistoricMonument === true) return 'monument';
  return record.inMonumentSurroundings === true ? 'surroundings' : null;
}

const distanceOrNull = (distance: number | null): number | null =>
  distance !== null && distance >= 0 ? distance : null;

function monument(
  record: HeritageRecord,
  status: MonumentStatus,
): BuildingHeritage['monument'] {
  const name = record.historicMonumentName?.trim() ?? '';
  if (status === null || name === '') return null;
  return {
    name,
    distance:
      status === 'monument'
        ? null
        : distanceOrNull(record.historicMonumentDistance),
  };
}

export function buildingHeritage(
  record: HeritageRecord,
): BuildingHeritage | null {
  const status = monumentStatus(record);
  const planHeritage = record.hasPlanHeritage === true;
  if (status === null && !planHeritage) return null;
  return {
    monumentStatus: status,
    monument: monument(record, status),
    planHeritage,
  };
}
