import type { AddressSuggestion } from '@house-atlas/shared';
import { useCallback, useState } from 'react';
import { useBuildingSelection } from '@/lib/use-building-selection';
import { useFocusOrigin } from '@/lib/use-focus-origin';

/**
 * What the map shows under its panel: the building picked on the map, in the
 * list of visible buildings or through one of its addresses, or else an address
 * chosen in the search that belongs to no building. Each pick from the list
 * makes a new `focusRequest`, for the panel to take the focus. Closing the panel
 * gives the focus back to the element that opened it, or to `fallback`.
 */
export function useMapSelection(
  onMapPick: (addresses: AddressSuggestion[]) => void,
) {
  const { selection, select } = useBuildingSelection(onMapPick);
  const { remember, restore } = useFocusOrigin();
  const [addressOnly, setAddressOnly] = useState<AddressSuggestion | null>(
    null,
  );
  const [focusRequest, setFocusRequest] = useState<number | null>(null);

  const pick = useCallback(
    (rnbId: string | null, list = false): void => {
      remember();
      setFocusRequest((current) => (list ? (current ?? 0) + 1 : null));
      setAddressOnly(null);
      select(rnbId);
    },
    [remember, select],
  );

  const choose = useCallback(
    (suggestion: AddressSuggestion): void => {
      remember();
      setFocusRequest(null);
      select(suggestion.rnbId, suggestion.id);
      setAddressOnly(suggestion.rnbId === null ? suggestion : null);
    },
    [remember, select],
  );

  const close = (fallback?: HTMLElement): void => {
    setAddressOnly(null);
    select(null);
    restore(fallback);
  };

  return { selection, addressOnly, focusRequest, pick, choose, close };
}
