import type { BuildingElectricity } from '@house-atlas/shared';
import { formatWholeNumber } from '@/lib/count-format';

type ElectricityYear = BuildingElectricity['years'][number];

export const MISSING_ELECTRICITY =
  'Aucune consommation publiée pour ce bâtiment : elle ne l’est que pour des immeubles d’au moins 10 logements.';

export const ELECTRICITY_NOTES = {
  withEstimate:
    'Un écart est normal : le compteur mesure aussi les appareils, que le DPE ne compte pas, et dépend des habitudes des occupants.',
  withoutEstimate:
    'Ce chiffre compte l’électricité des compteurs des logements, appareils compris, mais ni le gaz ni un chauffage collectif. Il ne se compare pas à la consommation estimée par un DPE.',
} as const;

export const kilowattHoursLabel = (value: number): string =>
  `${formatWholeNumber(value)} kWh`;

export const perDwellingLabel = (value: number): string =>
  `${kilowattHoursLabel(value)} par logement et par an`;

export const meteredDetail = ({ meterCount, year }: ElectricityYear): string =>
  `Moyenne de ${formatWholeNumber(meterCount)} compteurs résidentiels en ${year}, appareils compris`;

export const estimateDetail = (diagnosisCount: number): string =>
  `Moyenne de ${formatWholeNumber(diagnosisCount)} DPE d’appartement, chauffage et eau chaude électriques`;

export const latestFirst = (
  years: BuildingElectricity['years'],
): ElectricityYear[] => years.toSorted((a, b) => b.year - a.year);
