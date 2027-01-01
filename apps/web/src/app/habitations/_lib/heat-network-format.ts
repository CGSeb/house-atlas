import type { BuildingHeatNetwork } from '@house-atlas/shared';

type HeatNetworkDistance = NonNullable<BuildingHeatNetwork['distance']>;

export const ESTIMATE_NOTE =
  'Estimation à partir des réseaux et des projets connus : un bâtiment déjà raccordé peut ne pas être repéré ici.';

export const PRIORITY_NOTE =
  'Dans ce périmètre, se raccorder peut être obligatoire au remplacement d’un chauffage collectif : vérifiez en mairie avant de commencer.';

const DISTANCES: Record<HeatNetworkDistance, string> = {
  connected: 'Déjà raccordé',
  under100m: 'À moins de 100 m',
  from100To200m: 'De 100 à 200 m',
  from200To400m: 'De 200 à 400 m',
  over400m: 'À plus de 400 m',
};

export function distanceValue({ distance }: BuildingHeatNetwork): string {
  return distance === null ? 'Distance non connue' : DISTANCES[distance];
}
