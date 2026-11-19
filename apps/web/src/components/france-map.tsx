'use client';

import { useCallback, useRef, useState } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { AddressSuggestion } from '@house-atlas/shared';
import { AddressSearch } from '@/components/address-search';
import { BuildingPanel } from '@/components/building-panel';
import { VisibleBuildingsList } from '@/components/visible-buildings-list';
import { useSearchPrefill } from '@/lib/use-address-search-field';
import {
  selectedRnbId,
  useBuildingSelection,
} from '@/lib/use-building-selection';
import { useFocusOrigin } from '@/lib/use-focus-origin';
import { useFranceMap } from '@/lib/use-france-map';

const ADDRESS_ZOOM = 18;

/** The building selection, opened from the map, an address or the keyboard list. */
function useSelectionFocus() {
  const search = useSearchPrefill();
  const { selection, select } = useBuildingSelection(search.showAddresses);
  const { remember, restore } = useFocusOrigin();
  const [fromList, setFromList] = useState(false);

  const open = useCallback(
    (rnbId: string | null, addressId?: string, list = false): void => {
      remember();
      setFromList(list);
      select(rnbId, addressId);
    },
    [remember, select],
  );
  const close = (fallback?: HTMLElement): void => {
    select(null);
    restore(fallback);
  };

  return { search, selection, fromList, open, close };
}

/** Full-frame map centered on mainland France; its position is kept in the URL. */
export function FranceMap() {
  const container = useRef<HTMLElement>(null);
  const { search, selection, fromList, open, close } = useSelectionFocus();
  const selected = selectedRnbId(selection);
  const { mapRef, busy, buildings } = useFranceMap({
    container,
    selectedRnbId: selected,
    onPick: open,
  });

  const showAddress = (suggestion: AddressSuggestion): void => {
    open(suggestion.rnbId, suggestion.id);
    mapRef.current?.jumpTo({
      center: [suggestion.longitude, suggestion.latitude],
      zoom: ADDRESS_ZOOM,
    });
  };

  // MapLibre forces `position: relative` on its container, so the full-frame
  // positioning is done on a parent element.
  return (
    <div className="absolute inset-0">
      <AddressSearch
        key={search.key}
        prefill={search.prefill}
        onSelect={showAddress}
      />
      {buildings === null ? null : (
        <div className="absolute top-28 right-4 left-4 z-[5] md:top-auto md:bottom-10 md:left-auto md:w-80">
          <VisibleBuildingsList
            buildings={buildings}
            selectedRnbId={selected}
            onChoose={(rnbId) => open(rnbId, undefined, true)}
          />
        </div>
      )}
      <section
        ref={container}
        className="size-full"
        aria-label="Carte de France"
        aria-busy={busy}
      />
      {selection === null ? null : (
        <BuildingPanel
          key={selected}
          selection={selection}
          focusOnOpen={fromList}
          onClose={() => close(mapRef.current?.getCanvas())}
        />
      )}
    </div>
  );
}
