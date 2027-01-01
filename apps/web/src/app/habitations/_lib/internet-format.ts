import type { DwellingInternet, InternetAccess } from '@house-atlas/shared';

type InternetTechnology = InternetAccess['technology'];

export const INTERNET_DATE = 'Au 30 septembre 2026';

export const INTERNET_NOTE =
  'Un débit est un maximum en réception : il dépend aussi de l’offre choisie et de l’installation. Seul un opérateur peut confirmer le raccordement d’un logement.';

export const INTERNET_UNKNOWN =
  'L’ARCEP, l’autorité qui suit le déploiement de la fibre, ne donne pas d’information pour cette adresse. Cela ne veut pas dire que la fibre n’y est pas disponible.';

const TECHNOLOGY_LABELS: Record<InternetTechnology, string> = {
  fibre: 'Fibre',
  cable: 'Câble',
  copper: 'Cuivre (ADSL, VDSL)',
  fastRadio: 'Radio à très haut débit',
  radio: 'Radio à haut débit',
  fixed4g: '4G fixe',
  satellite: 'Satellite',
};

const FEMININE: ReadonlySet<InternetTechnology> = new Set([
  'fibre',
  'fastRadio',
  'radio',
  'fixed4g',
]);

const WIRELESS: ReadonlySet<InternetTechnology> = new Set([
  'fastRadio',
  'radio',
  'fixed4g',
  'satellite',
]);

const rate = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });

interface Rate {
  value: string;
  unit: string;
}

function rateOf(megabits: number): Rate {
  return megabits >= 1000
    ? { value: rate.format(megabits / 1000), unit: 'Gbit/s' }
    : { value: rate.format(megabits), unit: 'Mbit/s' };
}

const rateLabel = ({ value, unit }: Rate): string => `${value} ${unit}`;

export function downloadLabel({
  min,
  max,
}: InternetAccess['download']): string {
  const low = rateOf(min);
  if (max === null) return `${rateLabel(low)} et plus`;
  const high = rateOf(max);
  return low.unit === high.unit
    ? `De ${low.value} à ${rateLabel(high)}`
    : `De ${rateLabel(low)} à ${rateLabel(high)}`;
}

export function technologyLabel(technology: InternetTechnology): string {
  return TECHNOLOGY_LABELS[technology];
}

export function operatorsLabel(access: InternetAccess): string | null {
  if (access.operators.length === 0) return null;
  const offered = FEMININE.has(access.technology) ? 'Proposée' : 'Proposé';
  return `${offered} par ${access.operators.join(', ')}`;
}

export function partialLabel(
  access: InternetAccess,
  internet: DwellingInternet,
): string | null {
  if (access.buildingCount >= internet.buildingCount) return null;
  const buildings = access.buildingCount === 1 ? 'bâtiment' : 'bâtiments';
  return `Dans ${access.buildingCount} ${buildings} sur ${internet.buildingCount} recensés par l’ARCEP à cette adresse`;
}

export function fibreOf(internet: DwellingInternet): InternetAccess | null {
  return (
    internet.accesses.find(({ technology }) => technology === 'fibre') ?? null
  );
}

export function otherAccesses(internet: DwellingInternet): InternetAccess[] {
  const withFibre = fibreOf(internet) !== null;
  return internet.accesses.filter(
    ({ technology }) =>
      technology !== 'fibre' && !(withFibre && WIRELESS.has(technology)),
  );
}
