import type { ListedRisk } from '@house-atlas/shared';

export interface ListedRiskRow {
  code: string;
  label: string;
  familyCode: string;
}

const NATURAL_FAMILIES = ['11', '12', '14', '15', '16', '17'];
const TECHNOLOGICAL_FAMILIES = [
  '21',
  '22',
  '23',
  '24',
  '25',
  '31',
  '32',
  '33',
  '34',
  'AUTRE',
];

function familiesOf(
  rows: readonly ListedRiskRow[],
  order: readonly string[],
): ListedRisk[] {
  return order.flatMap((familyCode) => {
    const family = rows.find((row) => row.code === familyCode);
    if (family === undefined) return [];
    const subtypes = rows
      .filter((row) => row.familyCode === familyCode && row.code !== familyCode)
      .toSorted((a, b) => a.code.localeCompare(b.code))
      .map(({ label }) => label);
    return [{ code: familyCode, label: family.label, subtypes }];
  });
}

export function groupListedRisks(rows: readonly ListedRiskRow[]): {
  naturalRisks: ListedRisk[];
  technologicalRisks: ListedRisk[];
} {
  return {
    naturalRisks: familiesOf(rows, NATURAL_FAMILIES),
    technologicalRisks: familiesOf(rows, TECHNOLOGICAL_FAMILIES),
  };
}
