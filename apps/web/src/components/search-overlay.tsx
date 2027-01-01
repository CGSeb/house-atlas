'use client';

import type { AddressSuggestion } from '@house-atlas/shared';
import { AddressSearch } from '@/components/address-search';
import { Button } from '@/components/button';
import type { AddressSearchPrefill } from '@/lib/use-address-search-field';
import type { SearchOverlayState } from '@/lib/use-search-overlay';

export interface SearchPrefill {
  key: number;
  value?: AddressSearchPrefill | undefined;
}

interface SearchOverlayProps {
  overlay: Pick<SearchOverlayState, 'open' | 'panel' | 'close'>;
  onSelectAddress: (suggestion: AddressSuggestion) => void;
  prefill?: SearchPrefill | undefined;
  closedClassName?: string | undefined;
}

export function SearchOverlay({
  overlay: { open, panel, close },
  onSelectAddress,
  prefill,
  closedClassName,
}: SearchOverlayProps) {
  if (!open && closedClassName === undefined) return null;
  return (
    <div
      ref={panel}
      role={open ? 'dialog' : undefined}
      aria-modal={open ? true : undefined}
      aria-label={open ? 'Rechercher une adresse' : undefined}
      className={
        open
          ? 'fixed inset-0 z-40 flex items-start gap-2 bg-background p-4'
          : closedClassName
      }
    >
      <div className="w-full max-w-[520px] min-w-0">
        <AddressSearch
          key={prefill?.key}
          prefill={prefill?.value}
          onSelect={(suggestion) => {
            if (open) close();
            onSelectAddress(suggestion);
          }}
        />
      </div>
      {open ? (
        <Button variant="quiet" onClick={close}>
          Fermer
        </Button>
      ) : null}
    </div>
  );
}
