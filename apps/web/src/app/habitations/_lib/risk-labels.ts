import type {
  AddressRisks,
  AddressSuggestion,
  DisasterType,
  ListedRisk,
  PreventionPlan,
} from '@house-atlas/shared';
import { dayLabel } from '@/lib/day-label';

const CLAY_EXPOSURES: Record<
  NonNullable<AddressRisks['clayExposure']>,
  string
> = {
  low: 'faible',
  medium: 'moyenne',
  high: 'forte',
};

const SEISMIC_ZONES = ['très faible', 'faible', 'modérée', 'moyenne', 'forte'];

const RADON_CLASSES = [
  'faible',
  'faible, avec des facteurs qui peuvent faciliter son arrivée dans les bâtiments',
  'significatif',
];

const GEORISQUES_REPORT =
  'https://www.georisques.gouv.fr/mes-risques/connaitre-les-risques-pres-de-chez-moi/rapport2';

const graded = (value: number, names: readonly string[]): string =>
  `${value} – ${names[value - 1] ?? ''}`;

const typographic = (text: string): string => text.replaceAll("'", '’');

const lowerFirst = (text: string): string =>
  text.charAt(0).toLocaleLowerCase('fr-FR') + text.slice(1);

export function clayLabel(exposure: AddressRisks['clayExposure']): string {
  return exposure === null
    ? 'Aucune zone d’exposition cartographiée à l’adresse'
    : `Retrait-gonflement des argiles, à l’adresse : exposition ${CLAY_EXPOSURES[exposure]}`;
}

export function seismicLabel(zone: number | null): string {
  return zone === null
    ? 'Zone de sismicité non renseignée'
    : `Zone de sismicité de la commune : ${graded(zone, SEISMIC_ZONES)}`;
}

export function radonLabel(radonClass: number | null): string {
  return radonClass === null
    ? 'Potentiel radon non renseigné'
    : `Potentiel radon de la commune : ${graded(radonClass, RADON_CLASSES)}`;
}

export function listedRiskLabel({ label, subtypes }: ListedRisk): string {
  return typographic(
    subtypes.length === 0
      ? label
      : `${label} : ${subtypes.map(lowerFirst).join(', ')}`,
  );
}

function planStateLabel({ state, approvedOn }: PreventionPlan): string {
  if (state === 'inPreparation') return 'en cours d’élaboration';
  return approvedOn === null
    ? 'en vigueur'
    : `approuvé le ${dayLabel(approvedOn)}`;
}

export function preventionPlanLabel(plan: PreventionPlan): string {
  return typographic(
    [plan.name, plan.risks.join(', '), planStateLabel(plan)]
      .filter((part) => part !== '')
      .join(' – '),
  );
}

export function disasterLabel({
  label,
  orders,
  latestPublishedOn,
}: DisasterType): string {
  const published = dayLabel(latestPublishedOn);
  const type = typographic(label);
  return orders === 1
    ? `${type} : 1 arrêté, publié le ${published}`
    : `${type} : ${orders} arrêtés, le dernier publié le ${published}`;
}

export function georisquesReportUrl(
  address: AddressSuggestion,
  communeCode: string,
): string {
  const query = new URLSearchParams({
    typeForm: 'adresse',
    codeInsee: communeCode,
    lon: String(address.longitude),
    lat: String(address.latitude),
    adresse: address.label,
  });
  return `${GEORISQUES_REPORT}?${query}`;
}
