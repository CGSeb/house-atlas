import { type AddressRisks, AddressRisksSchema } from '@house-atlas/shared';
import { useEffect, useState } from 'react';

export type RisksState =
  | { status: 'loading' }
  | { status: 'ready'; risks: AddressRisks }
  | { status: 'error' };

async function fetchRisks(
  addressId: string,
  signal: AbortSignal,
): Promise<AddressRisks> {
  const response = await fetch(
    `/habitations/${encodeURIComponent(addressId)}/risks`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(`Risks of ${addressId} answered ${response.status}`);
  }
  return AddressRisksSchema.parse(await response.json());
}

export function useAddressRisks(addressId: string): RisksState {
  const [loaded, setLoaded] = useState<{
    addressId: string;
    state: RisksState;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchRisks(addressId, controller.signal).then(
      (risks) => setLoaded({ addressId, state: { status: 'ready', risks } }),
      () => {
        if (!controller.signal.aborted) {
          setLoaded({ addressId, state: { status: 'error' } });
        }
      },
    );
    return () => controller.abort();
  }, [addressId]);

  return loaded !== null && loaded.addressId === addressId
    ? loaded.state
    : { status: 'loading' };
}
