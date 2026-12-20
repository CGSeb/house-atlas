import type {
  DiagnosisDetails,
  DwellingCollective,
  DwellingDiagnosis,
  INSULATION_QUALITIES,
  SUMMER_COMFORTS,
  VENTILATIONS,
} from '@house-atlas/shared';
import { formatWholeNumber } from '@/lib/count-format';

export type DescribedOrigin = 'dwelling' | 'apartment' | 'building';

export interface DescribedDiagnosis {
  details: DiagnosisDetails;
  origin: DescribedOrigin;
  issuedOn: string | null;
  buildingType: string | null;
}

export const NOT_FILLED = {
  feminine: 'Non renseignée',
  masculine: 'Non renseigné',
} as const;

const BUILDING_COST = 'Non estimé pour un immeuble entier';

const INSULATION: Record<(typeof INSULATION_QUALITIES)[number], string> = {
  insufficient: 'Insuffisante',
  average: 'Moyenne',
  good: 'Bonne',
  veryGood: 'Très bonne',
};

const VENTILATION: Record<(typeof VENTILATIONS)[number], string> = {
  mechanicalSingleFlow: 'VMC simple flux',
  mechanicalDoubleFlow: 'VMC double flux',
  hybrid: 'Ventilation hybride',
  naturalDuct: 'Ventilation naturelle par conduit',
  airVents: 'Entrées d’air hautes et basses',
  windowsOnly: 'Ouverture des fenêtres',
  other: 'Autre ventilation',
};

const SUMMER_COMFORT: Record<(typeof SUMMER_COMFORTS)[number], string> = {
  insufficient: 'Insuffisant',
  average: 'Moyen',
  good: 'Bon',
};

export function describedDiagnosis(
  diagnosis: DwellingDiagnosis | null,
  collective: DwellingCollective | null,
): DescribedDiagnosis | null {
  const apartment = collective?.latestApartmentDiagnosis ?? null;
  if (apartment !== null)
    return {
      details: apartment.details,
      origin: 'apartment',
      issuedOn: apartment.issuedOn,
      buildingType: null,
    };
  const building = collective?.buildingDiagnosis ?? null;
  if (building !== null)
    return {
      details: building.details,
      origin: 'building',
      issuedOn: building.issuedOn,
      buildingType: null,
    };
  if (diagnosis === null) return null;
  const { details, issuedOn, buildingType } = diagnosis;
  return { details, origin: 'dwelling', issuedOn, buildingType };
}

export const insulationLabel = (
  quality: (typeof INSULATION_QUALITIES)[number] | null,
): string | null => (quality === null ? null : INSULATION[quality]);

export const ventilationLabel = (
  ventilation: (typeof VENTILATIONS)[number] | null,
): string | null => (ventilation === null ? null : VENTILATION[ventilation]);

export const airConditioningLabel = (present: boolean | null): string | null =>
  present === null ? null : present ? 'Oui' : 'Non';

export const summerComfortLabel = (
  comfort: (typeof SUMMER_COMFORTS)[number] | null,
): string | null => (comfort === null ? null : SUMMER_COMFORT[comfort]);

export const consumptionLabel = (
  perSquareMeter: number | null,
): string | null =>
  perSquareMeter === null
    ? null
    : `${formatWholeNumber(perSquareMeter)} kWh/m²/an`;

export const describesWholeBuilding = ({
  origin,
  buildingType,
}: Pick<DescribedDiagnosis, 'origin' | 'buildingType'>): boolean =>
  origin === 'building' || buildingType === 'immeuble';

export function annualCostLabel(described: DescribedDiagnosis): string | null {
  if (describesWholeBuilding(described)) return BUILDING_COST;
  const cost = described.details.annualCost;
  return cost === null ? null : `Environ ${formatWholeNumber(cost)} € par an`;
}
