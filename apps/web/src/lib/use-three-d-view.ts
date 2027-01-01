import type { Map as MapLibreMap, MapMovementEvent } from 'maplibre-gl';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  readFlatPreference,
  useFlatPreference,
  writeFlatPreference,
} from '@/lib/flat-preference';
import { linkedView, THREE_D_MIN_ZOOM } from '@/lib/map-url';

const CONTROL_CLASS = 'maplibregl-ctrl maplibregl-ctrl-group';
const DEFAULT_3D_PITCH = 45;

function flatten(map: MapLibreMap): void {
  if (map.getPitch() !== 0) map.setPitch(0);
}

function useAutomaticTilt(map: MapLibreMap | null) {
  const pending = useRef(false);

  const tilt = useCallback((target: MapLibreMap): void => {
    target.easeTo({ pitch: DEFAULT_3D_PITCH });
    pending.current = target.getPitch() < DEFAULT_3D_PITCH;
  }, []);

  useEffect(() => {
    if (map === null) return;
    let below = map.getZoom() < THREE_D_MIN_ZOOM;
    let zoomed = false;
    const onZoom = (): void => {
      const nowBelow = map.getZoom() < THREE_D_MIN_ZOOM;
      zoomed = true;
      if (nowBelow === below) return;
      below = nowBelow;
      pending.current = !below && !readFlatPreference();
    };
    const onMoveEnd = (): void => {
      if (!zoomed) return;
      zoomed = false;
      if (below || readFlatPreference()) flatten(map);
      else if (pending.current) tilt(map);
    };
    const onPitch = (event?: MapMovementEvent): void => {
      if (event?.originalEvent || map.getPitch() >= DEFAULT_3D_PITCH)
        pending.current = false;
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
  }, [map, tilt]);

  return useCallback(
    (target: MapLibreMap, automatic: boolean) => {
      pending.current = false;
      if (readFlatPreference() || target.getZoom() < THREE_D_MIN_ZOOM)
        flatten(target);
      else if (automatic) tilt(target);
    },
    [tilt],
  );
}

export function useThreeDView() {
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const forced = useFlatPreference();
  const applyView = useAutomaticTilt(map);

  const connect = useCallback(
    (next: MapLibreMap, openingHash: string): void => {
      const element = document.createElement('div');
      element.className = CONTROL_CLASS;
      next.addControl(
        { onAdd: () => element, onRemove: () => element.remove() },
        'top-right',
      );
      applyView(next, linkedView(openingHash)?.pitch === null);
      setMap(next);
      setSlot(element);
    },
    [applyView],
  );

  const toggle = useCallback((): void => {
    writeFlatPreference(!readFlatPreference());
    if (map !== null) applyView(map, true);
  }, [map, applyView]);

  return { connect, slot, forced, toggle };
}
