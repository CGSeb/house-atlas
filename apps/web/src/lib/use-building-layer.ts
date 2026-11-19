import type { Map as MapLibreMap } from 'maplibre-gl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type BuildingLayers, connectBuildings } from '@/lib/building-map';
import type { MapFilters } from '@/lib/map-filters';
import {
  type VisibleBuilding,
  sameBuildings,
  visibleBuildings,
} from '@/lib/visible-buildings';

interface BuildingLayerOptions {
  origin: string;
  filters: () => MapFilters;
}

/**
 * The buildings of the map: `connect` draws them and reports clicked ones to
 * `onPick`, the selected one is outlined, and `visible` lists the ones in view (none below the zoom of the list).
 */
export function useBuildingLayer(
  selectedRnbId: string | null,
  onPick: (rnbId: string | null) => void,
) {
  const layer = useRef<BuildingLayers | null>(null);
  const selected = useRef(selectedRnbId);
  const [visible, setVisible] = useState<VisibleBuilding[]>([]);

  const connect = useCallback(
    (map: MapLibreMap, options: BuildingLayerOptions): void => {
      layer.current = connectBuildings(map, options, onPick);
      layer.current.highlight(selected.current);
      map.on('idle', () => {
        const next = visibleBuildings(map) ?? [];
        setVisible((current) =>
          sameBuildings(current, next) ? current : next,
        );
      });
    },
    [onPick],
  );

  useEffect(() => {
    selected.current = selectedRnbId;
    layer.current?.highlight(selectedRnbId);
  }, [selectedRnbId]);

  return { connect, visible };
}
