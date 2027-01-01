import type { DwellingPermit } from '@house-atlas/shared';
import { parcelPermit } from '../db/schema.js';

export const PERMIT_COLUMNS = {
  number: parcelPermit.permitNumber,
  kind: parcelPermit.kind,
  authorizedOn: parcelPermit.authorizedOn,
  nature: parcelPermit.nature,
  createdDwellings: parcelPermit.createdDwellingCount,
  createdHousingArea: parcelPermit.createdHousingArea,
  createdPremisesArea: parcelPermit.createdPremisesArea,
  progress: parcelPermit.progress,
};

export interface PermitRecord {
  number: string;
  kind: string;
  authorizedOn: string | null;
  nature: string | null;
  createdDwellings: number | null;
  createdHousingArea: number | null;
  createdPremisesArea: number | null;
  progress: string | null;
  hasParcelLink: boolean;
}

const KINDS: Record<string, DwellingPermit['kind']> = {
  building: 'building',
  priorDeclaration: 'priorDeclaration',
  demolition: 'demolition',
  development: 'development',
};

const NATURES: Record<string, NonNullable<DwellingPermit['nature']>> = {
  newConstruction: 'newConstruction',
  extension: 'extension',
  transformation: 'transformation',
  transformationWithExtension: 'transformationWithExtension',
  transformationWithReduction: 'transformationWithReduction',
  reduction: 'reduction',
  worksOnExisting: 'worksOnExisting',
};

const PROGRESSES: Record<string, NonNullable<DwellingPermit['progress']>> = {
  authorized: 'authorized',
  started: 'started',
  completed: 'completed',
};

const coded = <T>(codes: Record<string, T>, stored: string | null): T | null =>
  stored === null ? null : (codes[stored] ?? null);

export function dwellingPermit(record: PermitRecord): DwellingPermit | null {
  const kind = coded(KINDS, record.kind);
  if (kind === null) return null;
  const { hasParcelLink, nature, progress, ...rest } = record;
  return {
    ...rest,
    kind,
    nature: coded(NATURES, nature),
    progress: coded(PROGRESSES, progress),
    link: hasParcelLink ? 'parcel' : 'address',
  };
}
