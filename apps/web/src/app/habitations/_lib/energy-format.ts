import { dayLabel } from '@/lib/day-label';
import {
  type DescribedDiagnosis,
  type DescribedOrigin,
  NOT_FILLED,
  airConditioningLabel,
  annualCostLabel,
  describesWholeBuilding,
  consumptionLabel,
  insulationLabel,
  summerComfortLabel,
} from './diagnosis-details-format';

export interface EnergyRow {
  label: string;
  value: string;
  detail?: string;
}

export const BUILDING_MARKER = 'cet immeuble';

const BUILDING_SUBJECT = 'l’immeuble';

const SUBJECTS: Record<string, string> = {
  maison: 'la maison',
  immeuble: BUILDING_SUBJECT,
};

const MARKERS: Record<string, string> = {
  maison: 'cette maison',
  immeuble: BUILDING_MARKER,
};

const SUMMER_COMFORT_DETAIL =
  'Selon l’isolation, l’inertie et les protections solaires';

const USES = 'chauffage, eau chaude, climatisation, éclairage et ventilation.';

const NOTE_LEADS: Record<Exclude<DescribedOrigin, 'dwelling'>, string> = {
  apartment:
    'Isolation, chauffage et consommation viennent du dernier DPE d’appartement',
  building:
    'Isolation, chauffage et consommation viennent du DPE de l’immeuble',
};

export const scaleMarker = (buildingType: string | null): string =>
  (buildingType === null ? undefined : MARKERS[buildingType]) ?? 'ce logement';

function consumingSubject({
  origin,
  buildingType,
}: DescribedDiagnosis): string {
  if (origin === 'apartment') return 'cet appartement';
  if (origin === 'building') return BUILDING_SUBJECT;
  return (
    (buildingType === null ? undefined : SUBJECTS[buildingType]) ??
    'le logement'
  );
}

export const consumptionTitle = (described: DescribedDiagnosis): string =>
  `Ce que ${consumingSubject(described)} consomme`;

export const consumptionFootnote = (described: DescribedDiagnosis): string =>
  describesWholeBuilding(described)
    ? `Consommation en énergie primaire pour un usage standard : ${USES}`
    : `Consommation en énergie primaire et coût pour un usage standard : ${USES}`;

export function originNote({
  origin,
  issuedOn,
}: DescribedDiagnosis): { lead: string; rest: string } | null {
  if (origin === 'dwelling') return null;
  const date =
    issuedOn === null ? ', non daté.' : `, du ${dayLabel(issuedOn)}.`;
  const others =
    origin === 'apartment'
      ? ' Les autres logements peuvent être différents.'
      : '';
  return { lead: NOTE_LEADS[origin], rest: `${date}${others}` };
}

export function consumptionRows(described: DescribedDiagnosis): EnergyRow[] {
  const { details } = described;
  const comfort = summerComfortLabel(details.summerComfort);
  return [
    {
      label: 'Consommation estimée',
      value:
        consumptionLabel(details.primaryEnergyPerSquareMeter) ??
        NOT_FILLED.feminine,
    },
    {
      label: 'Coût annuel estimé',
      value: annualCostLabel(described) ?? NOT_FILLED.masculine,
    },
    comfort === null
      ? { label: 'Confort d’été', value: NOT_FILLED.masculine }
      : {
          label: 'Confort d’été',
          value: comfort,
          detail: SUMMER_COMFORT_DETAIL,
        },
    {
      label: 'Climatisation',
      value:
        airConditioningLabel(details.airConditioning) ?? NOT_FILLED.feminine,
    },
    {
      label: 'Isolation de l’ensemble',
      value: insulationLabel(details.insulation.overall) ?? NOT_FILLED.feminine,
    },
  ];
}
