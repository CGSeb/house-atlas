import type { Map as MapLibreMap } from 'maplibre-gl';
import { useCallback, useState } from 'react';
import { isThreeD } from '@/lib/building-map';
import { THREE_D_PITCH } from '@/lib/map-url';

const CONTROL_CLASS = 'maplibregl-ctrl maplibregl-ctrl-group';

export function useThreeDView() {
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [threeD, setThreeD] = useState(false);

  const connect = useCallback((next: MapLibreMap): void => {
    const element = document.createElement('div');
    element.className = CONTROL_CLASS;
    next.addControl(
      { onAdd: () => element, onRemove: () => element.remove() },
      'top-right',
    );
    next.on('pitch', () => setThreeD(isThreeD(next)));
    setThreeD(isThreeD(next));
    setMap(next);
    setSlot(element);
  }, []);

  const toggle = useCallback((): void => {
    if (map === null) return;
    if (isThreeD(map)) {
      map.easeTo({ pitch: 0, bearing: 0 });
    } else {
      map.easeTo({ pitch: THREE_D_PITCH });
    }
  }, [map]);

  return { connect, slot, threeD, toggle };
}
