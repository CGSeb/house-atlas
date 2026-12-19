'use client';

import {
  ADDRESS_QUERY_MAX_LENGTH,
  type AddressSuggestion,
} from '@house-atlas/shared';
import { Search } from 'lucide-react';
import { useId, useRef } from 'react';
import { AddressSearchResults } from '@/components/address-search-results';
import {
  type AddressSearchPrefill,
  useAddressSearchField,
} from '@/lib/use-address-search-field';

interface AddressSearchProps {
  onSelect: (suggestion: AddressSuggestion) => void;
  prefill?: AddressSearchPrefill | undefined;
  size?: keyof typeof SIZES;
}

const SIZES = {
  regular: {
    field: 'h-11 pl-10 text-sm',
    icon: 'top-3 left-3.5 size-5',
    hint: 'top-3',
  },
  large: {
    field: 'h-15 pl-13 text-lg shadow-sm',
    icon: 'top-4.5 left-4.5 size-6',
    hint: 'top-4.5',
  },
} as const;

/**
 * Address field whose suggestions are reached with the arrow keys. `prefill`
 * is read on mount: give the component a new `key` to write in it again.
 */
export function AddressSearch({
  onSelect,
  prefill,
  size = 'regular',
}: AddressSearchProps) {
  const sized = SIZES[size];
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
    <search className="relative w-full" onBlur={search.onBlur}>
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
        className={`w-full rounded-md border-2 border-foreground bg-surface-raised text-foreground placeholder:text-muted focus:border-accent ${sized.field} ${search.hint === null ? 'pr-4' : 'pr-28'}`}
      />
      <Search
        aria-hidden
        className={`pointer-events-none absolute text-muted ${sized.icon}`}
      />
      {search.hint === null ? null : (
        <span
          id={hintId}
          className={`pointer-events-none absolute right-4 text-sm text-muted ${sized.hint}`}
        >
          ({search.hint})
        </span>
      )}
      <div className="absolute inset-x-0 top-full z-20">
        <AddressSearchResults
          listRef={listRef}
          state={search.state}
          onSelect={search.choose}
          onSuggestionKeyDown={search.onSuggestionKeyDown}
        />
      </div>
    </search>
  );
}
