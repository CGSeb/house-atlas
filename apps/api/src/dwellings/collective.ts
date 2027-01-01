import type { DwellingCollective } from '@house-atlas/shared';
import { type DetailRow, diagnosisDetails } from './diagnosis-details.js';

export interface DiagnosisRow {
  id: string;
  issuedOn: string | null;
  energyLabel: string | null;
  climateLabel: string | null;
  buildingType: string | null;
  livingArea: number | null;
  isNew: boolean;
  buildingDiagnosisId: string | null;
  detail: DetailRow;
}

export type Scope = 'address' | 'building';

type Labels = DwellingCollective['apartmentLabels']['energy'];

type Apartment = Pick<
  DiagnosisRow,
  'livingArea' | 'energyLabel' | 'climateLabel'
>;

const MIN_AREA = 9;
const MAX_AREA = 1000;

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

const isBuilding = (row: DiagnosisRow): boolean =>
  row.buildingType === 'immeuble';

const isApartment = (row: DiagnosisRow): boolean =>
  row.buildingType === 'appartement';

interface Copy {
  buildingId: string;
  row: DiagnosisRow;
}

const copies = (rows: readonly DiagnosisRow[]): Copy[] =>
  rows.flatMap((row) =>
    isApartment(row) && row.buildingDiagnosisId !== null
      ? [{ buildingId: row.buildingDiagnosisId, row }]
      : [],
  );

export const byText = (left: string, right: string): number =>
  left < right ? -1 : Number(left > right);

const isIndividual = (row: DiagnosisRow): boolean =>
  isApartment(row) && row.buildingDiagnosisId === null;

const laterDate = (left: string | null, right: string | null): string | null =>
  left === null || (right !== null && right > left) ? right : left;

export const isCollective = (rows: readonly DiagnosisRow[]): boolean =>
  rows.some((row) => isBuilding(row) || isApartment(row));

export function latestCampaign(rows: readonly DiagnosisRow[]): Set<string> {
  const copyDates = new Map<string, string | null>();
  for (const { buildingId, row } of copies(rows)) {
    const known = copyDates.get(buildingId);
    copyDates.set(
      buildingId,
      known === undefined ? row.issuedOn : laterDate(known, row.issuedOn),
    );
  }
  const latest = [...copyDates.values()].reduce(laterDate, null);
  return new Set(
    [...copyDates]
      .filter(([, issuedOn]) => issuedOn === latest)
      .map(([id]) => id),
  );
}

function buildingDiagnosis(
  candidates: readonly DiagnosisRow[],
): DwellingCollective['buildingDiagnosis'] {
  const latest = candidates.map((row) => row.issuedOn).reduce(laterDate, null);
  const [first, ...others] = candidates
    .filter((row) => row.issuedOn === latest)
    .toSorted((left, right) => byText(left.id, right.id));
  if (first === undefined) return null;
  const sameLabels = others.every(
    (row) =>
      row.energyLabel === first.energyLabel &&
      row.climateLabel === first.climateLabel,
  );
  if (!sameLabels) return null;
  const { issuedOn, energyLabel, climateLabel } = first;
  const details = diagnosisDetails(first.detail, first.buildingType);
  return { issuedOn, energyLabel, climateLabel, details };
}

const sameValue = <T>(left: T | null, right: T | null): boolean =>
  left === right;

const tenths = (area: number | null): number | null =>
  area === null ? null : Math.round(area * 10);

export function withoutDuplicates<
  T extends Pick<DiagnosisRow, 'issuedOn' | 'livingArea' | 'energyLabel'>,
>(rows: readonly T[]): T[] {
  return rows.filter(
    (row, index) =>
      rows.findIndex(
        (other) =>
          sameValue(other.issuedOn, row.issuedOn) &&
          sameValue(tenths(other.livingArea), tenths(row.livingArea)) &&
          sameValue(other.energyLabel, row.energyLabel),
      ) === index,
  );
}

function apartmentAreas(
  apartments: readonly Apartment[],
): DwellingCollective['apartmentAreas'] {
  const areas = apartments.flatMap(({ livingArea }) =>
    livingArea !== null && livingArea >= MIN_AREA && livingArea <= MAX_AREA
      ? [Math.round(livingArea)]
      : [],
  );
  if (areas.length === 0) return null;
  return {
    min: Math.min(...areas),
    max: Math.max(...areas),
    count: areas.length,
  };
}

function labelCounts(labels: readonly (string | null)[]): Labels {
  const counts: Labels = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0 };
  for (const letter of LETTERS) {
    counts[letter] = labels.filter((label) => label === letter).length;
  }
  return counts;
}

function latestApartmentDiagnosis(
  scope: Scope,
  individuals: readonly DiagnosisRow[],
): DwellingCollective['latestApartmentDiagnosis'] {
  const [latest] = individuals.toSorted(
    (left, right) =>
      Number(left.energyLabel === null) - Number(right.energyLabel === null) ||
      byText(right.issuedOn ?? '', left.issuedOn ?? '') ||
      byText(left.id, right.id),
  );
  if (latest === undefined) return null;
  const { issuedOn, energyLabel, climateLabel, livingArea, isNew } = latest;
  const details = diagnosisDetails(latest.detail, latest.buildingType);
  return {
    issuedOn,
    energyLabel,
    climateLabel,
    livingArea,
    isNew,
    scope,
    details,
  };
}

export const EMPTY_COLLECTIVE: DwellingCollective = {
  buildingDiagnosis: null,
  apartmentAreas: null,
  apartmentLabels: {
    total: 0,
    energy: labelCounts([]),
    climate: labelCounts([]),
  },
  latestApartmentDiagnosis: null,
};

export function collective(
  scope: Scope,
  retained: readonly DiagnosisRow[],
  campaignBuildings: readonly DiagnosisRow[],
): DwellingCollective {
  const campaign = latestCampaign(retained);
  const individuals = retained.filter(isIndividual);
  const campaignCopies = copies(retained)
    .filter(({ buildingId }) => campaign.has(buildingId))
    .map(({ row }) => row);
  const candidates = [
    ...retained.filter(isBuilding),
    ...campaignBuildings.filter(
      (row) =>
        isBuilding(row) &&
        campaign.has(row.id) &&
        !retained.some((other) => other.id === row.id),
    ),
  ];
  const apartments: Apartment[] = [
    ...withoutDuplicates(individuals),
    ...campaignCopies,
  ];
  return {
    buildingDiagnosis: buildingDiagnosis(candidates),
    apartmentAreas: apartmentAreas(apartments),
    apartmentLabels: {
      total: apartments.length,
      energy: labelCounts(apartments.map((apartment) => apartment.energyLabel)),
      climate: labelCounts(
        apartments.map((apartment) => apartment.climateLabel),
      ),
    },
    latestApartmentDiagnosis: latestApartmentDiagnosis(scope, individuals),
  };
}
