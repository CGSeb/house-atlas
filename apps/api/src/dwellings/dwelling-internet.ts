import {
  type DwellingInternet,
  INTERNET_TECHNOLOGIES,
  type InternetAccess,
} from '@house-atlas/shared';
import { internetAccess, internetAddress } from '../db/schema.js';

export const INTERNET_COLUMNS = {
  buildingCount: internetAddress.buildingCount,
  access: {
    technology: internetAccess.technology,
    buildingCount: internetAccess.buildingCount,
    downloadClass: internetAccess.downloadClass,
    operators: internetAccess.operators,
  },
};

interface AccessRecord {
  technology: string;
  buildingCount: number;
  downloadClass: string;
  operators: string[];
}

export interface InternetRecord {
  buildingCount: number;
  access: AccessRecord | null;
}

const DOWNLOAD_CLASSES: Record<string, InternetAccess['download']> = {
  HD05: { min: 0.512, max: 4 },
  HD3: { min: 2, max: 10 },
  BHD8: { min: 6, max: 25 },
  THD30: { min: 20, max: 100 },
  THD100: { min: 100, max: 1000 },
  THD1G: { min: 1000, max: null },
};

const operatorOrder = new Intl.Collator('fr', { sensitivity: 'base' });

const isTechnology = (value: string): value is InternetAccess['technology'] =>
  INTERNET_TECHNOLOGIES.some((technology) => technology === value);

function internetAccessOf(record: AccessRecord): InternetAccess | null {
  const download = DOWNLOAD_CLASSES[record.downloadClass];
  const { technology } = record;
  if (download === undefined || !isTechnology(technology)) return null;
  return {
    technology,
    buildingCount: record.buildingCount,
    download,
    operators: record.operators.toSorted(operatorOrder.compare),
  };
}

const technologyRank = ({ technology }: InternetAccess): number =>
  INTERNET_TECHNOLOGIES.indexOf(technology);

export function dwellingInternet(
  records: readonly InternetRecord[],
): DwellingInternet | null {
  const [first] = records;
  if (first === undefined) return null;
  return {
    buildingCount: first.buildingCount,
    accesses: records
      .flatMap(({ access }) =>
        access === null ? [] : (internetAccessOf(access) ?? []),
      )
      .toSorted((a, b) => technologyRank(a) - technologyRank(b)),
  };
}
