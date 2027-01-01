import type {
  DwellingCollective,
  DwellingDiagnosis,
} from '@house-atlas/shared';
import type { DrawingRow } from '@/components/drawing-rows';
import { formatWholeNumber } from '@/lib/count-format';
import {
  apartmentsCardValue,
  buildingDiagnosisTitle,
} from '../_lib/collective-format';
import { NOT_FILLED } from '../_lib/diagnosis-details-format';
import { areaLabel, diagnosisTitle, dwellingTypeLabel } from '../_lib/format';

type Scope = DwellingDiagnosis['scope'];

function BuildingScopeNote() {
  return (
    <span>
      <strong className="font-semibold">DPE du bâtiment</strong> : aucun DPE
      n’est publié pour cette adresse, celui-ci a été établi pour une autre
      adresse du même bâtiment.
    </span>
  );
}

const withScope = (row: DrawingRow, scope: Scope): DrawingRow =>
  scope === 'building' ? { ...row, detail: <BuildingScopeNote /> } : row;

const areaRow = (label: string, area: number | null): DrawingRow => ({
  label,
  value: area === null ? NOT_FILLED.feminine : areaLabel(area),
});

const yearRow = (year: number | null): DrawingRow => ({
  label: 'Année de construction, selon le DPE',
  value: year === null ? NOT_FILLED.feminine : String(year),
});

export function dwellingRows(
  diagnosis: DwellingDiagnosis,
  constructionYear: number | null,
): DrawingRow[] {
  const { buildingType, livingArea, othersAtAddress } = diagnosis;
  const rows: DrawingRow[] = [
    withScope(
      { label: 'Date', value: diagnosisTitle(diagnosis) },
      diagnosis.scope,
    ),
    {
      label: 'Type de logement',
      value:
        buildingType === null
          ? NOT_FILLED.masculine
          : dwellingTypeLabel(buildingType),
    },
    areaRow('Surface habitable', livingArea),
    yearRow(constructionYear),
  ];
  if (othersAtAddress === 0) return rows;
  return [
    ...rows,
    {
      label: 'Autres DPE à cette adresse',
      value: formatWholeNumber(othersAtAddress),
    },
  ];
}

function latestApartmentRows(
  { latestApartmentDiagnosis: latest }: DwellingCollective,
  constructionYear: number | null,
): DrawingRow[] {
  if (latest === null) return [];
  return [
    withScope(
      { label: 'Dernier DPE d’appartement', value: diagnosisTitle(latest) },
      latest.scope,
    ),
    areaRow('Surface de cet appartement', latest.livingArea),
    yearRow(constructionYear),
  ];
}

export function collectiveRows(
  collective: DwellingCollective,
  constructionYear: number | null,
): DrawingRow[] {
  const { buildingDiagnosis, apartmentLabels } = collective;
  const building =
    buildingDiagnosis === null
      ? []
      : [
          {
            label: 'Tout l’immeuble',
            value: buildingDiagnosisTitle(buildingDiagnosis.issuedOn),
          },
        ];
  const apartments =
    apartmentLabels.total === 0
      ? []
      : [
          {
            label: 'Appartements diagnostiqués',
            value: apartmentsCardValue(collective),
          },
        ];
  return [
    ...building,
    ...apartments,
    ...latestApartmentRows(collective, constructionYear),
  ];
}
