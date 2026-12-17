import type {
  DIAGNOSIS_ENERGIES,
  DiagnosisDetails,
  DwellingCollective,
  DwellingDiagnosis,
  HEATING_SYSTEMS,
  INSULATION_QUALITIES,
  SUMMER_COMFORTS,
  VENTILATIONS,
} from '@house-atlas/shared';
import { formatWholeNumber } from '@/lib/count-format';

type DescribedOrigin = 'dwelling' | 'apartment' | 'building';

export interface DescribedDiagnosis {
  details: DiagnosisDetails;
  origin: DescribedOrigin;
}

export const NOT_FILLED = {
  feminine: 'Non renseignée',
  masculine: 'Non renseigné',
} as const;

export const EMPTY_GROUP = 'Non renseigné par ce DPE.';

export const BUILDING_COST = 'Non estimé pour un immeuble entier';

export const ORIGIN_NOTES: Record<
  Exclude<DescribedOrigin, 'dwelling'>,
  string
> = {
  apartment: 'Ces informations viennent du dernier DPE d’appartement.',
  building: 'Ces informations viennent du DPE de l’immeuble.',
};

const INSULATION: Record<(typeof INSULATION_QUALITIES)[number], string> = {
  insufficient: 'Insuffisante',
  average: 'Moyenne',
  good: 'Bonne',
  veryGood: 'Très bonne',
};

const ENERGIES: Record<(typeof DIAGNOSIS_ENERGIES)[number], string> = {
  electricity: 'Électricité',
  gas: 'Gaz',
  heatNetwork: 'Réseau de chaleur',
  wood: 'Bois',
  fuelOil: 'Fioul',
  lpg: 'Gaz en citerne ou en bouteille',
  other: 'Autre énergie',
};

const HEATING_SYSTEM_DETAILS: Record<(typeof HEATING_SYSTEMS)[number], string> =
  {
    individual: 'Chauffage individuel',
    collective: 'Chauffage collectif',
    mixed: 'Chauffage individuel et collectif',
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
    return { details: apartment.details, origin: 'apartment' };
  const building = collective?.buildingDiagnosis ?? null;
  if (building !== null)
    return { details: building.details, origin: 'building' };
  return diagnosis === null
    ? null
    : { details: diagnosis.details, origin: 'dwelling' };
}

export const insulationLabel = (
  quality: (typeof INSULATION_QUALITIES)[number] | null,
): string | null => (quality === null ? null : INSULATION[quality]);

export const energyLabel = (
  energy: (typeof DIAGNOSIS_ENERGIES)[number] | null,
): string | null => (energy === null ? null : ENERGIES[energy]);

export const heatingSystemLabel = (
  system: (typeof HEATING_SYSTEMS)[number] | null,
): string | undefined =>
  system === null ? undefined : HEATING_SYSTEM_DETAILS[system];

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

export function annualCostLabel(
  cost: number | null,
  origin: DescribedOrigin,
): string | null {
  if (origin === 'building') return BUILDING_COST;
  return cost === null ? null : `Environ ${formatWholeNumber(cost)} € par an`;
}
