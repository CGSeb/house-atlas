'use client';

import { AddressSearch } from '@/components/address-search';
import { useOpenDwelling } from '@/lib/use-open-dwelling';

export function HomeSearch() {
  return (
    <AddressSearch
      size="large"
      submitLabel="Ouvrir la maison"
      onSelect={useOpenDwelling()}
    />
  );
}
