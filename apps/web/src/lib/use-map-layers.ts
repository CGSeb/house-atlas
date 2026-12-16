import {
  type AddressSuggestion,
  NeighbourhoodPricesSchema,
  NeighbourhoodRentsSchema,
} from '@house-atlas/shared';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { type RefObject, useCallback } from 'react';
import { useSearchPrefill } from '@/lib/use-address-search-field';
import { useBuildingLayer } from '@/lib/use-building-layer';
import { selectedRnbId } from '@/lib/use-building-selection';
import { useFranceMap } from '@/lib/use-france-map';
import { useMapFilters } from '@/lib/use-map-filters';
import { useMapSelection } from '@/lib/use-map-selection';
import { useNeighbourhoodData } from '@/lib/use-neighbourhood-data';
import {
  selectedCode,
  useNeighbourhoodSelection,
} from '@/lib/use-neighbourhood-selection';

const ADDRESS_ZOOM = 18;

export function useMapLayers(container: RefObject<HTMLElement | null>) {
  const search = useSearchPrefill();
  const selection = useMapSelection(search.showAddresses);
  const { pick } = selection;
  const closeBuilding = useCallback(() => pick(null), [pick]);
  const neighbourhoods = useNeighbourhoodSelection(closeBuilding);
  const { connect } = neighbourhoods;
  const code = selectedCode(neighbourhoods.selection);
  const prices = useNeighbourhoodData(
    code,
    'prices',
    NeighbourhoodPricesSchema,
  );
  const rents = useNeighbourhoodData(code, 'rents', NeighbourhoodRentsSchema);
  const filters = useMapFilters();
  const { currentFilters, connect: connectFilters } = filters;
  const selected = selectedRnbId(selection.selection);
  const buildings = useBuildingLayer(selected, pick);
  const { connect: connectBuildings } = buildings;

  const connectLayers = useCallback(
    (map: MapLibreMap): void => {
      const { origin } = window.location;
      connectBuildings(map, { origin, filters: () => currentFilters.current });
      connectFilters(map);
      connect(map, origin);
    },
    [connectBuildings, connect, currentFilters, connectFilters],
  );
  const { mapRef, busy } = useFranceMap(container, connectLayers);
  return {
    search,
    selection,
    selected,
    neighbourhoods,
    prices,
    rents,
    filters,
    visible: buildings.visible,
    mapRef,
    busy,
  };
}

export type MapLayers = ReturnType<typeof useMapLayers>;

export function addressShower({
  neighbourhoods,
  selection,
  mapRef,
}: MapLayers) {
  return (suggestion: AddressSuggestion): void => {
    neighbourhoods.select(null);
    selection.choose(suggestion);
    mapRef.current?.jumpTo({
      center: [suggestion.longitude, suggestion.latitude],
      zoom: ADDRESS_ZOOM,
    });
  };
}

export function selectionKey({ selection, neighbourhoods }: MapLayers) {
  const rnbId = selectedRnbId(selection.selection);
  if (rnbId !== null) return `building:${rnbId}`;
  if (selection.addressOnly !== null) {
    return `address:${selection.addressOnly.id}`;
  }
  const code = selectedCode(neighbourhoods.selection);
  return code === null ? null : `neighbourhood:${code}`;
}
