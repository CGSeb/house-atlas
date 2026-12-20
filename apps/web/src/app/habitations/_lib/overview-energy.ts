import type {
  Dwelling,
  DwellingCollective,
  DwellingDiagnosis,
} from '@house-atlas/shared';
import { plural } from '@/lib/count-format';
import { dayLabel } from '@/lib/day-label';
import { MISSING } from '@/lib/missing-data';
import {
  areaRangeLabel,
  buildingDiagnosisTitle,
  displayableDwellingCount,
  hasCollectiveEnergy,
  presentLetters,
} from './collective-format';
import { areaLabel, UNKNOWN_LABEL } from './format';

function diagnosisDate({ issuedOn }: DwellingDiagnosis) {
  return issuedOn === null
    ? 'DPE non daté.'
    : `Selon le diagnostic du ${dayLabel(issuedOn)}.`;
}

function individual(diagnosis: DwellingDiagnosis | null, house: boolean) {
  if (diagnosis === null) return { value: MISSING.diagnosis, sentence: '' };
  const { livingArea, energyLabel, climateLabel } = diagnosis;
  const area = house && livingArea !== null ? areaLabel(livingArea) : null;
  const label =
    energyLabel === null ? null : `${area ? 'é' : 'É'}tiquette ${energyLabel}`;
  const climate =
    house && climateLabel !== null
      ? `Étiquette climat : ${climateLabel}. `
      : '';
  return {
    value: [area, label].filter(Boolean).join(', ') || UNKNOWN_LABEL,
    sentence: climate + diagnosisDate(diagnosis),
  };
}

function apartmentSentence(total: number, count: number | null) {
  if (!total) return '';
  const subject =
    total === 1
      ? '1 appartement a'
      : `${plural(total, 'appartement', 'appartements')} ont`;
  const of =
    count === null
      ? ''
      : `, sur les ${plural(count, 'logement', 'logements')} de l’immeuble`;
  return `${subject} un diagnostic publié${of}.`;
}

function surfaceSubject(count: number, total: number) {
  if (count === total) return count === 1 ? 'Il fait' : 'Ils font';
  return count === 1
    ? 'Le seul appartement dont la surface est connue fait'
    : `Les ${count} appartements dont la surface est connue font`;
}
function surfaces({
  apartmentAreas: areas,
  apartmentLabels,
}: DwellingCollective) {
  if (!areas) return '';
  const subject = surfaceSubject(areas.count, apartmentLabels.total);
  return `${subject} ${areas.min === areas.max ? '' : 'de '}${areaRangeLabel(areas)}.`;
}

function apartments(collective: DwellingCollective, count: number | null) {
  const {
    buildingDiagnosis: building,
    apartmentLabels: { total, energy },
  } = collective;
  const letters = presentLetters(energy);
  const missing = total - letters.reduce((sum, item) => sum + item.count, 0);
  const distribution = letters
    .map(
      (item) => `${plural(item.count, 'logement', 'logements')} ${item.letter}`,
    )
    .join(', ');
  const value = building?.energyLabel
    ? `Étiquette ${building.energyLabel} pour l’immeuble`
    : distribution || UNKNOWN_LABEL;
  const sentence = [
    building ? `${buildingDiagnosisTitle(building.issuedOn)}.` : '',
    apartmentSentence(total, count),
    surfaces(collective),
    missing > 0 ? `${missing} sans étiquette.` : '',
  ]
    .filter(Boolean)
    .join(' ');
  return { value, sentence };
}

export function overviewEnergy(dwelling: Dwelling) {
  const { diagnosis, collective } = dwelling;
  if (!collective || !hasCollectiveEnergy(collective))
    return { ...individual(diagnosis, !collective), ids: ['dpe'] };
  const count = displayableDwellingCount(dwelling, collective);
  return {
    ...apartments(collective, count),
    ids:
      count !== null && collective.apartmentLabels.total > 0
        ? ['dpe', 'bdnb']
        : ['dpe'],
  };
}
