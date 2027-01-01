import type { BuildingHeatNetwork } from '@house-atlas/shared';
import { buildingCharacteristics } from '../db/schema.js';

export const HEAT_NETWORK_COLUMNS = {
  heatNetworkDistance: buildingCharacteristics.heatNetworkDistance,
  heatNetworkPlanned: buildingCharacteristics.heatNetworkPlanned,
  inHeatNetworkPriorityArea: buildingCharacteristics.inHeatNetworkPriorityArea,
};

export type HeatNetworkRecord = Pick<
  typeof buildingCharacteristics.$inferSelect,
  keyof typeof HEAT_NETWORK_COLUMNS
>;

type Distance = BuildingHeatNetwork['distance'];

const DISTANCES: Record<string, NonNullable<Distance>> = {
  connected: 'connected',
  under100m: 'under100m',
  from100To200m: 'from100To200m',
  from200To400m: 'from200To400m',
  over400m: 'over400m',
};

const distanceOf = (stored: string | null): Distance =>
  stored === null ? null : (DISTANCES[stored] ?? null);

export function buildingHeatNetwork(
  record: HeatNetworkRecord,
): BuildingHeatNetwork | null {
  const distance = distanceOf(record.heatNetworkDistance);
  const priorityArea = record.inHeatNetworkPriorityArea === true;
  if (!priorityArea && (distance === null || distance === 'over400m')) {
    return null;
  }
  return { distance, planned: record.heatNetworkPlanned, priorityArea };
}
