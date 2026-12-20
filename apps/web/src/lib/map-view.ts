import type { Map as MapLibreMap } from 'maplibre-gl';
import { BUILDINGS_MIN_ZOOM } from '@/lib/building-map';
import {
  centreNeighbourhood,
  NEIGHBOURHOOD_ZOOMS,
} from '@/lib/neighbourhood-map';

const BALMA: [number, number] = [1.50316, 43.61056];
const ZOOMS = { houses: 16, neighbourhoods: 12.5 };
export type MapView = keyof typeof ZOOMS | 'overview';

export function viewAt(zoom: number): MapView {
  if (zoom >= BUILDINGS_MIN_ZOOM) return 'houses';
  return zoom >= NEIGHBOURHOOD_ZOOMS.minzoom ? 'neighbourhoods' : 'overview';
}

export function changeView(
  map: MapLibreMap | null,
  target: keyof typeof ZOOMS,
): void {
  if (!map) return;
  const current = viewAt(map.getZoom());
  if (current === target) return;
  if (current !== 'overview' && !map.loaded()) {
    map.once('idle', () => changeView(map, target));
    return;
  }
  const zoom = ZOOMS[target];
  if (current === 'overview' || centreNeighbourhood(map) === null) {
    map.easeTo({ zoom, center: BALMA });
  } else {
    map.easeTo({ zoom });
  }
}
