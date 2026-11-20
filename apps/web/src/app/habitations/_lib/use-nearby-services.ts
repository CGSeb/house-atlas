import { type NearbyServices, NearbyServicesSchema } from '@house-atlas/shared';
import { useEffect, useState } from 'react';

export type NearbyServicesState =
  | { status: 'loading' }
  | { status: 'ready'; services: NearbyServices }
  | { status: 'error' };

async function fetchNearbyServices(
  addressId: string,
  signal: AbortSignal,
): Promise<NearbyServices> {
  const response = await fetch(
    `/dwellings/${encodeURIComponent(addressId)}/services`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(`Services of ${addressId} answered ${response.status}`);
  }
  return NearbyServicesSchema.parse(await response.json());
}

export function useNearbyServices(addressId: string): NearbyServicesState {
  const [loaded, setLoaded] = useState<{
    addressId: string;
    state: NearbyServicesState;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchNearbyServices(addressId, controller.signal).then(
      (services) =>
        setLoaded({ addressId, state: { status: 'ready', services } }),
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
