import type { BuildingHeritage } from '@house-atlas/shared';
import { distanceLabel } from './nearby-services-format';

type MonumentStatus = NonNullable<BuildingHeritage['monumentStatus']>;

export const MISSING_HERITAGE =
  'Aucune protection repérée pour ce bâtiment. Cette source n’identifie ni les sites patrimoniaux remarquables ni les sites classés ou inscrits : vérifiez en mairie avant des travaux extérieurs.';

export const PLAN_HERITAGE = {
  value: 'Patrimoine bâti repéré',
  detail: 'Bâtiment situé dans un périmètre patrimonial du PLU',
};

const MONUMENT_STATUSES: Record<MonumentStatus, string> = {
  monument: 'Repéré comme monument historique',
  surroundings: 'Aux abords d’un monument historique',
};

const MONUMENT_NOTES: Record<MonumentStatus, string> = {
  monument:
    'Les travaux sur un monument historique demandent en général l’accord de l’État, hors entretien courant : contactez la direction régionale des affaires culturelles (DRAC) avant de commencer.',
  surroundings:
    'Aux abords d’un monument, les travaux peuvent demander une autorisation, avec l’accord de l’architecte des Bâtiments de France : vérifiez en mairie avant de commencer.',
};

const PLAN_NOTE =
  'Ce périmètre du PLU peut être propre à la commune ou reprendre un site patrimonial remarquable : les règles à respecter se vérifient en mairie.';

const NEAR_DISTANCE = 10;

export function hasHeritageCards(
  heritage: BuildingHeritage | null,
): heritage is BuildingHeritage {
  return (
    heritage !== null &&
    (heritage.monumentStatus !== null || heritage.planHeritage)
  );
}

export function monumentStatusLabel(status: MonumentStatus): string {
  return MONUMENT_STATUSES[status];
}

function capitalized(name: string): string {
  return name.charAt(0).toLocaleUpperCase('fr-FR') + name.slice(1);
}

function distancePhrase(meters: number): string {
  return meters < NEAR_DISTANCE
    ? 'à moins de 10 m'
    : `à ${distanceLabel(meters)}`;
}

export function monumentDetail({
  monumentStatus,
  monument,
}: BuildingHeritage): string | null {
  if (monument === null) return null;
  const name = capitalized(monument.name);
  return monumentStatus === 'surroundings' && monument.distance !== null
    ? `${name}, ${distancePhrase(monument.distance)}`
    : name;
}

export function heritageNotes({
  monumentStatus,
  planHeritage,
}: BuildingHeritage): string[] {
  return [
    ...(monumentStatus === null ? [] : [MONUMENT_NOTES[monumentStatus]]),
    ...(planHeritage ? [PLAN_NOTE] : []),
  ];
}
