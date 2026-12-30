import {
  type AddressSuggestion,
  CommunePricesSchema,
  CommuneRentsSchema,
  NeighbourhoodPricesSchema,
  NeighbourhoodRentsSchema,
} from '@house-atlas/shared';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { type RefObject, useCallback, useEffect, useRef } from 'react';
import { useSearchPrefill } from '@/lib/use-address-search-field';
import { connectDpeLetters, type DpeLetters } from '@/lib/dpe-letters';
import { useBuildingLayer } from '@/lib/use-building-layer';
import { selectedRnbId } from '@/lib/use-building-selection';
import {
  communePath,
  selectedCommuneCode,
  useCommuneSelection,
} from '@/lib/use-commune-selection';
import { useFranceMap } from '@/lib/use-france-map';
import { useMapFilters } from '@/lib/use-map-filters';
import { useMapSelection } from '@/lib/use-map-selection';
import { useThreeDView } from '@/lib/use-three-d-view';
import {
  useLoadedData,
  useNeighbourhoodData,
} from '@/lib/use-neighbourhood-data';
import {
  selectedCode,
  useNeighbourhoodSelection,
} from '@/lib/use-neighbourhood-selection';

const ADDRESS_ZOOM = 18;

function useSelections(showAddresses: (found: AddressSuggestion[]) => void) {
  const selection = useMapSelection(showAddresses);
  const { pick } = selection;
  const closeNeighbourhood = useRef<() => void>(() => undefined);
  const closeCommune = useRef<() => void>(() => undefined);
  const onNeighbourhoodPick = useCallback(() => {
    pick(null);
    closeCommune.current();
  }, [pick]);
  const onCommunePick = useCallback(() => {
    pick(null);
    closeNeighbourhood.current();
  }, [pick]);
  const neighbourhoods = useNeighbourhoodSelection(onNeighbourhoodPick);
  const communes = useCommuneSelection(onCommunePick);
  const { select: selectNeighbourhood } = neighbourhoods;
  const { select: selectCommune } = communes;
  useEffect(() => {
    closeNeighbourhood.current = () => selectNeighbourhood(null);
    closeCommune.current = () => selectCommune(null);
  }, [selectNeighbourhood, selectCommune]);
  const pickBuilding = useCallback(
    (rnbId: string | null, list = false): void => {
      if (rnbId !== null) closeCommune.current();
      pick(rnbId, list);
    },
    [pick],
  );
  return {
    selection: { ...selection, pick: pickBuilding },
    neighbourhoods,
    communes,
  };
}

function useCommuneData(code: string | null) {
  const path = code === null ? null : communePath(code);
  return {
    prices: useLoadedData(
      path === null ? null : `${path}/prices`,
      CommunePricesSchema,
    ),
    rents: useLoadedData(
      path === null ? null : `${path}/rents`,
      CommuneRentsSchema,
    ),
  };
}

function useNeighbourhoodFigures(code: string | null) {
  const prices = useNeighbourhoodData(
    code,
    'prices',
    NeighbourhoodPricesSchema,
  );
  const rents = useNeighbourhoodData(code, 'rents', NeighbourhoodRentsSchema);
  return { prices, rents };
}

export function useMapLayers(container: RefObject<HTMLElement | null>) {
  const search = useSearchPrefill();
  const { selection, neighbourhoods, communes } = useSelections(
    search.showAddresses,
  );
  const { connect } = neighbourhoods;
  const { connect: connectCommunes } = communes;
  const { prices, rents } = useNeighbourhoodFigures(
    selectedCode(neighbourhoods.selection),
  );
  const communeData = useCommuneData(selectedCommuneCode(communes.selection));
  const mapFilters = useMapFilters();
  const { currentFilters, connect: connectFilters, filters } = mapFilters;
  const selected = selectedRnbId(selection.selection);
  const buildings = useBuildingLayer(selected, selection.pick);
  const { connect: connectBuildings } = buildings;
  const letters = useRef<DpeLetters | null>(null);
  const threeD = useThreeDView();
  const { connect: connectThreeD } = threeD;

  const connectLayers = useCallback(
    (map: MapLibreMap, openingHash: string): void => {
      const { origin } = window.location;
      connectThreeD(map, openingHash);
      connectBuildings(map, { origin, filters: () => currentFilters.current });
      letters.current = connectDpeLetters(map);
      connectFilters(map);
      connect(map, origin);
      connectCommunes(map);
    },
    [
      connectThreeD,
      connectBuildings,
      connect,
      connectCommunes,
      currentFilters,
      connectFilters,
    ],
  );
  useEffect(() => letters.current?.refresh(), [filters]);
  const { mapRef, busy } = useFranceMap(container, connectLayers);
  return {
    search,
    selection,
    selected,
    neighbourhoods,
    communes,
    prices,
    rents,
    communeData,
    filters: mapFilters,
    visible: buildings.visible,
    threeD,
    mapRef,
    busy,
  };
}

export type MapLayers = ReturnType<typeof useMapLayers>;

export function addressShower({
  neighbourhoods,
  communes,
  selection,
  mapRef,
}: MapLayers) {
  return (suggestion: AddressSuggestion): void => {
    mapRef.current?.jumpTo({
      center: [suggestion.longitude, suggestion.latitude],
      zoom: ADDRESS_ZOOM,
    });
    neighbourhoods.select(null);
    communes.select(null);
    selection.choose(suggestion);
  };
}

export function selectionKey({
  selection,
  neighbourhoods,
  communes,
}: MapLayers) {
  const rnbId = selectedRnbId(selection.selection);
  if (rnbId !== null) return `building:${rnbId}`;
  if (selection.addressOnly !== null) {
    return `address:${selection.addressOnly.id}`;
  }
  const code = selectedCode(neighbourhoods.selection);
  if (code !== null) return `neighbourhood:${code}`;
  const commune = selectedCommuneCode(communes.selection);
  return commune === null ? null : `commune:${commune}`;
}
