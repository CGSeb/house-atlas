import type { AddressSuggestion } from '@house-atlas/shared';
import { useCallback, useState } from 'react';
import { useBuildingSelection } from '@/lib/use-building-selection';

/**
 * What the map shows under its panel: the building picked on the map or
 * through one of its addresses, or else an address chosen in the search that
 * belongs to no building.
 */
export function useMapSelection(
  onMapPick: (addresses: AddressSuggestion[]) => void,
) {
  const { selection, select } = useBuildingSelection(onMapPick);
  const [addressOnly, setAddressOnly] = useState<AddressSuggestion | null>(
    null,
  );

  const pick = useCallback(
    (rnbId: string | null): void => {
      setAddressOnly(null);
      select(rnbId);
    },
    [select],
  );

  const choose = useCallback(
    (suggestion: AddressSuggestion): void => {
      select(suggestion.rnbId, suggestion.id);
      setAddressOnly(suggestion.rnbId === null ? suggestion : null);
    },
    [select],
  );

  const panel = { selection, addressOnly, onClose: () => pick(null) };
  return { panel, pick, choose };
}
