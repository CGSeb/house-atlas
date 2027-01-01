import {
  type AddressSuggestion,
  type Building,
  BuildingSchema,
} from '@house-atlas/shared';
import { useCallback, useRef, useState } from 'react';

export type BuildingSelection =
  | { status: 'loading'; rnbId: string }
  | { status: 'ready'; building: Building }
  | { status: 'error'; rnbId: string };

export async function fetchBuilding(
  rnbId: string,
  signal: AbortSignal,
): Promise<Building> {
  const response = await fetch(`/buildings/${encodeURIComponent(rnbId)}`, {
    signal,
  });
  if (!response.ok) {
    throw new Error(`Building ${rnbId} answered ${response.status}`);
  }
  return BuildingSchema.parse(await response.json());
}

function chosenFirst(
  addresses: AddressSuggestion[],
  addressId: string | undefined,
): AddressSuggestion[] {
  const chosen = addresses.filter(({ id }) => id === addressId);
  return [...chosen, ...addresses.filter(({ id }) => id !== addressId)];
}

/** How many addresses a building has besides the one shown, or null when it has no other. */
export function otherAddresses(addresses: AddressSuggestion[]): string | null {
  const others = addresses.length - 1;
  if (others < 1) return null;
  return others === 1 ? '+1 adresse' : `+${others} adresses`;
}

/**
 * The building shown in the panel. One picked on the map, rather than through
 * one of its addresses, reports its addresses to `onMapPick`.
 */
export function useBuildingSelection(
  onMapPick: (addresses: AddressSuggestion[]) => void,
) {
  const [selection, setSelection] = useState<BuildingSelection | null>(null);
  const pending = useRef<AbortController | null>(null);

  const select = useCallback(
    (rnbId: string | null, addressId?: string): void => {
      pending.current?.abort();
      if (rnbId === null) {
        setSelection(null);
        return;
      }
      const controller = new AbortController();
      pending.current = controller;
      setSelection({ status: 'loading', rnbId });
      fetchBuilding(rnbId, controller.signal).then(
        (building) => {
          const addresses = chosenFirst(building.addresses, addressId);
          setSelection({
            status: 'ready',
            building: { ...building, addresses },
          });
          if (addressId === undefined) onMapPick(addresses);
        },
        () => {
          if (!controller.signal.aborted) {
            setSelection({ status: 'error', rnbId });
          }
        },
      );
    },
    [onMapPick],
  );

  return { selection, select };
}

/** The identifier of the selected building, known before its data loads. */
export function selectedRnbId(
  selection: BuildingSelection | null,
): string | null {
  if (selection === null) return null;
  return selection.status === 'ready'
    ? selection.building.rnbId
    : selection.rnbId;
}
