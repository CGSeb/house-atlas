import type { BuildingHeatNetwork } from '@house-atlas/shared';

type HeatNetworkDistance = NonNullable<BuildingHeatNetwork['distance']>;

export const MISSING_HEAT_NETWORK =
  'Aucun réseau de chaleur repéré près de ce bâtiment. Les maisons sont rarement étudiées.';

export const ESTIMATE_NOTE =
  'Estimation à partir des réseaux et des projets connus : un bâtiment déjà raccordé peut ne pas être repéré ici.';

export const PRIORITY_NOTE =
  'Dans ce périmètre, se raccorder peut être obligatoire au remplacement d’un chauffage collectif : vérifiez en mairie avant de commencer.';

export const PRIORITY_AREA = {
  value: 'Bâtiment concerné',
  detail: 'Zone de développement prioritaire du réseau',
};

const DISTANCES: Record<HeatNetworkDistance, string> = {
  connected: 'Déjà raccordé',
  under100m: 'À moins de 100 m',
  from100To200m: 'De 100 à 200 m',
  from200To400m: 'De 200 à 400 m',
  over400m: 'À plus de 400 m',
};

export function networkCardLabel({ distance }: BuildingHeatNetwork): string {
  return distance === 'connected' ? 'Raccordement' : 'Réseau le plus proche';
}

export function distanceValue({ distance }: BuildingHeatNetwork): string {
  return distance === null ? 'Distance non connue' : DISTANCES[distance];
}

export function networkDetail({
  distance,
  planned,
}: BuildingHeatNetwork): string | null {
  if (distance === 'connected' || planned === null) return null;
  return planned ? 'Réseau en construction ou en projet' : 'Réseau existant';
}

export function heatNetworkNotes({
  distance,
  priorityArea,
}: BuildingHeatNetwork): string[] {
  if (distance === 'connected') return [];
  return [...(priorityArea ? [PRIORITY_NOTE] : []), ESTIMATE_NOTE];
}
