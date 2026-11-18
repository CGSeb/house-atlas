'use client';

import {
  ADDRESS_QUERY_MAX_LENGTH,
  type AddressSuggestion,
} from '@house-atlas/shared';
import { useId, useRef } from 'react';
import { AddressSearchResults } from '@/components/address-search-results';
import { useAddressSearchField } from '@/lib/use-address-search-field';

interface AddressSearchProps {
  onSelect: (suggestion: AddressSuggestion) => void;
}

/** Address field whose suggestions are reached with the arrow keys. */
export function AddressSearch({ onSelect }: AddressSearchProps) {
  const fieldId = useId();
  const fieldRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const search = useAddressSearchField({ fieldRef, listRef, onSelect });

  return (
    <search
      className="absolute top-4 right-14 left-4 z-10 sm:right-auto sm:w-96"
      onBlur={search.onBlur}
    >
      <label htmlFor={fieldId} className="sr-only">
        Rechercher une adresse
      </label>
      <input
        ref={fieldRef}
        id={fieldId}
        type="search"
        autoComplete="off"
        enterKeyHint="search"
        maxLength={ADDRESS_QUERY_MAX_LENGTH}
        placeholder="Rechercher une adresse"
        value={search.query}
        onChange={(event) => search.change(event.target.value)}
        onClick={search.reopen}
        onKeyDown={search.onFieldKeyDown}
        className="w-full rounded-lg border border-muted bg-surface-raised px-3 py-2 text-sm text-foreground shadow-lg placeholder:text-muted"
      />
      <AddressSearchResults
        listRef={listRef}
        state={search.state}
        onSelect={search.choose}
        onSuggestionKeyDown={search.onSuggestionKeyDown}
      />
    </search>
  );
}
