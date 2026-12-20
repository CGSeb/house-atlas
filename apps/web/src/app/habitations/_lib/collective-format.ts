import type { Dwelling, DwellingCollective } from '@house-atlas/shared';
import type { ScaleNote } from '@/components/dpe-scale';
import type {
  LabelDistribution,
  SummaryFigure,
  SummaryLabel,
} from '@/components/dwelling-summary';
import { formatWholeNumber, plural } from '@/lib/count-format';
import { dayLabel } from '@/lib/day-label';
import { DPE_LETTERS, type LabelScale } from '@/lib/energy-labels';
import { MISSING } from '@/lib/missing-data';
import { UNKNOWN_LABEL, areaLabel } from './format';

type Areas = NonNullable<DwellingCollective['apartmentAreas']>;
type Labels = DwellingCollective['apartmentLabels'];
type LabelCounts = Labels['energy'];
type BuildingDiagnosis = NonNullable<DwellingCollective['buildingDiagnosis']>;

const PASSOIRE_LABELS: readonly string[] = ['F', 'G'];
const MIN_DWELLING_COUNT = 2;

export const hasCollectiveEnergy = ({
  buildingDiagnosis,
  apartmentLabels,
}: DwellingCollective): boolean =>
  buildingDiagnosis !== null || apartmentLabels.total > 0;

const apartmentsLabel = (count: number): string =>
  plural(count, 'appartement', 'appartements');

const diagnosedLabel = (count: number): string =>
  plural(count, 'appartement diagnostiqué', 'appartements diagnostiqués');

const areaRangeLabel = ({ min, max }: Areas): string =>
  min === max
    ? areaLabel(min)
    : `${formatWholeNumber(min)} à ${areaLabel(max)}`;

export const buildingDiagnosisTitle = (issuedOn: string | null): string =>
  issuedOn === null
    ? 'DPE de l’immeuble, non daté'
    : `DPE de l’immeuble du ${dayLabel(issuedOn)}`;

export function apartmentsCardValue({
  apartmentAreas,
  apartmentLabels,
}: DwellingCollective): string {
  if (apartmentAreas === null)
    return `${apartmentsLabel(apartmentLabels.total)}, surface non renseignée`;
  const range = areaRangeLabel(apartmentAreas);
  const surface =
    apartmentAreas.min === apartmentAreas.max ? range : `de ${range}`;
  return `${apartmentsLabel(apartmentAreas.count)}, ${surface}`;
}

export function displayableDwellingCount(
  { buildingDetails }: Pick<Dwelling, 'buildingDetails'>,
  { apartmentAreas, apartmentLabels }: DwellingCollective,
): number | null {
  const count = buildingDetails?.dwellingCount ?? null;
  if (count === null || count < MIN_DWELLING_COUNT) return null;
  if (buildingDetails?.groupBuildingCount !== 1) return null;
  const counted = Math.max(apartmentAreas?.count ?? 0, apartmentLabels.total);
  return count >= counted ? count : null;
}

export function collectiveHeadParts(
  dwelling: Dwelling,
  collective: DwellingCollective,
): string[] {
  const count = displayableDwellingCount(dwelling, collective);
  const areas = collective.apartmentAreas;
  const building =
    count === null
      ? 'Immeuble'
      : `Immeuble de ${plural(count, 'logement', 'logements')}`;
  if (areas === null) return [building];
  const noun = areas.min === areas.max ? 'logement' : 'logements';
  return [building, `${noun} de ${areaRangeLabel(areas)}`];
}

export function apartmentsFigure({
  apartmentAreas,
}: DwellingCollective): SummaryFigure {
  if (apartmentAreas === null)
    return { title: 'Logements', value: MISSING.area, missing: true };
  return {
    title: 'Logements',
    value: areaRangeLabel(apartmentAreas),
    context: diagnosedLabel(apartmentAreas.count),
  };
}

const scaleTitle = (scale: LabelScale): string =>
  scale === 'energy' ? 'énergie' : 'climat';

export const presentLetters = (counts: LabelCounts) =>
  DPE_LETTERS.filter((letter) => counts[letter] > 0).map((letter) => ({
    letter,
    count: counts[letter],
  }));

function labelDistribution(
  counts: LabelCounts,
  scale: LabelScale,
): LabelDistribution | null {
  const present = presentLetters(counts);
  if (present.length === 0) return null;
  const reading = present
    .map(({ letter, count }) => `${count} ${letter}`)
    .join(', ');
  return {
    counts: present,
    name: `Étiquettes ${scaleTitle(scale)} des appartements diagnostiqués : ${reading}`,
  };
}

function apartmentsDetail(
  labels: Labels,
  scale: LabelScale,
  withBuilding: boolean,
): string | undefined {
  if (withBuilding) return 'DPE de l’immeuble sans étiquette';
  if (scale === 'climate') return undefined;
  const labelled = DPE_LETTERS.reduce(
    (sum, letter) => sum + labels.energy[letter],
    0,
  );
  const diagnosed = diagnosedLabel(labels.total);
  const unlabelled = labels.total - labelled;
  return unlabelled > 0
    ? `${diagnosed} · ${unlabelled} sans étiquette`
    : diagnosed;
}

function apartmentsTile(
  labels: Labels,
  scale: LabelScale,
  withBuilding: boolean,
): SummaryLabel {
  const distribution = labelDistribution(labels[scale], scale);
  if (distribution === null) return { label: null, missing: UNKNOWN_LABEL };
  return {
    label: null,
    missing: UNKNOWN_LABEL,
    distribution,
    detail: apartmentsDetail(labels, scale, withBuilding),
  };
}

function buildingTile(
  building: BuildingDiagnosis,
  scale: LabelScale,
): SummaryLabel | null {
  const label =
    scale === 'energy' ? building.energyLabel : building.climateLabel;
  if (label === null) return null;
  if (scale === 'climate') return { label, missing: UNKNOWN_LABEL };
  return {
    label,
    missing: UNKNOWN_LABEL,
    detail: buildingDiagnosisTitle(building.issuedOn),
  };
}

export function collectiveLabelTile(
  { buildingDiagnosis, apartmentLabels }: DwellingCollective,
  scale: LabelScale,
): SummaryLabel | null {
  if (buildingDiagnosis !== null)
    return (
      buildingTile(buildingDiagnosis, scale) ??
      apartmentsTile(apartmentLabels, scale, true)
    );
  if (apartmentLabels.total > 0)
    return apartmentsTile(apartmentLabels, scale, false);
  return null;
}

export function collectivePassoireText({
  buildingDiagnosis,
  apartmentLabels,
}: DwellingCollective): string | null {
  const label = buildingDiagnosis?.energyLabel ?? null;
  if (label !== null)
    return PASSOIRE_LABELS.includes(label)
      ? `Étiquette énergie ${label} : cet immeuble est classé passoire énergétique (étiquette F ou G).`
      : null;
  const { total, energy } = apartmentLabels;
  const poor = energy.F + energy.G;
  if (poor === 0) return null;
  const diagnosed = total > 1 ? 'diagnostiqués' : 'diagnostiqué';
  const classed = poor > 1 ? 'sont classés' : 'est classé';
  return `${apartmentsLabel(poor)} sur ${formatWholeNumber(total)} ${diagnosed} ${classed} passoire énergétique (étiquette F ou G).`;
}

export function scaleNotes(
  counts: LabelCounts,
  title: string,
): readonly ScaleNote[] {
  return presentLetters(counts).map(({ letter, count }) => ({
    letter,
    text: apartmentsLabel(count),
    reading: `${title} ${letter} : ${diagnosedLabel(count)}`,
  }));
}
