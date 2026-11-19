'use client';

import {
  ADDRESS_QUERY_MAX_LENGTH,
  type AddressSuggestion,
} from '@house-atlas/shared';
import { useId, useRef } from 'react';
import { AddressSearchResults } from '@/components/address-search-results';
import {
  type AddressSearchPrefill,
  useAddressSearchField,
} from '@/lib/use-address-search-field';

interface AddressSearchProps {
  onSelect: (suggestion: AddressSuggestion) => void;
  prefill?: AddressSearchPrefill | undefined;
}

/**
 * Address field whose suggestions are reached with the arrow keys. `prefill`
 * is read on mount: give the component a new `key` to write in it again.
 */
export function AddressSearch({ onSelect, prefill }: AddressSearchProps) {
  const fieldId = useId();
  const hintId = useId();
  const fieldRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const search = useAddressSearchField({
    prefill,
    fieldRef,
    listRef,
    onSelect,
  });

  return (
    <search
      className="absolute top-4 right-14 left-4 z-10 sm:right-auto sm:w-md"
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
        aria-describedby={search.hint === null ? undefined : hintId}
        className={`w-full rounded-lg border border-muted bg-surface-raised py-2 pl-3 text-sm text-foreground shadow-lg placeholder:text-muted ${search.hint === null ? 'pr-3' : 'pr-28'}`}
      />
      {search.hint === null ? null : (
        <span
          id={hintId}
          className="pointer-events-none absolute top-2 right-3 text-sm text-muted"
        >
          ({search.hint})
        </span>
      )}
      <AddressSearchResults
        listRef={listRef}
        state={search.state}
        onSelect={search.choose}
        onSuggestionKeyDown={search.onSuggestionKeyDown}
      />
    </search>
  );
}
