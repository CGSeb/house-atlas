import type { Map as MapLibreMap } from 'maplibre-gl';
import { useCallback, useEffect, useState } from 'react';
import {
  readFlatPreference,
  useFlatPreference,
  writeFlatPreference,
} from '@/lib/flat-preference';
import {
  type LinkedView,
  linkedView,
  THREE_D_MIN_ZOOM,
  THREE_D_PITCH,
} from '@/lib/map-url';

const CONTROL_CLASS = 'maplibregl-ctrl maplibregl-ctrl-group';

function flatten(map: MapLibreMap): void {
  if (map.getPitch() !== 0) map.setPitch(0);
}

function openInView(
  map: MapLibreMap,
  forced: boolean,
  linked: LinkedView | null,
): void {
  if (forced || map.getZoom() < THREE_D_MIN_ZOOM) {
    flatten(map);
    return;
  }
  if (linked?.pitch === null) map.easeTo({ pitch: THREE_D_PITCH });
}

export function useThreeDView() {
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const forced = useFlatPreference();

  const connect = useCallback(
    (next: MapLibreMap, openingHash: string): void => {
      const element = document.createElement('div');
      element.className = CONTROL_CLASS;
      next.addControl(
        { onAdd: () => element, onRemove: () => element.remove() },
        'top-right',
      );
      openInView(next, readFlatPreference(), linkedView(openingHash));
      setMap(next);
      setSlot(element);
    },
    [],
  );

  useEffect(() => {
    if (map === null) return;
    let below = map.getZoom() < THREE_D_MIN_ZOOM;
    let crossing: 'below' | 'above' | null = null;
    const onZoom = (): void => {
      const nowBelow = map.getZoom() < THREE_D_MIN_ZOOM;
      if (nowBelow === below) return;
      below = nowBelow;
      crossing = nowBelow ? 'below' : 'above';
    };
    const onMoveEnd = (): void => {
      if (crossing === null) return;
      const side = crossing;
      crossing = null;
      if (side === 'below') flatten(map);
      else if (!readFlatPreference()) map.easeTo({ pitch: THREE_D_PITCH });
    };
    const onPitch = (): void => {
      if (readFlatPreference() || map.getZoom() < THREE_D_MIN_ZOOM)
        flatten(map);
    };
    map.on('zoom', onZoom);
    map.on('moveend', onMoveEnd);
    map.on('pitch', onPitch);
    return () => {
      map.off('zoom', onZoom);
      map.off('moveend', onMoveEnd);
      map.off('pitch', onPitch);
    };
  }, [map]);

  const toggle = useCallback((): void => {
    const next = !readFlatPreference();
    writeFlatPreference(next);
    if (map === null) return;
    if (next) flatten(map);
    else if (map.getZoom() >= THREE_D_MIN_ZOOM)
      map.easeTo({ pitch: THREE_D_PITCH });
  }, [map]);

  return { connect, slot, forced, toggle };
}
