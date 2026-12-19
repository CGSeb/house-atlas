'use client';

import {
  ADDRESS_QUERY_MAX_LENGTH,
  type AddressSuggestion,
} from '@house-atlas/shared';
import { Search } from 'lucide-react';
import { type ReactNode, type RefObject, useId, useRef } from 'react';
import { AddressSearchResults } from '@/components/address-search-results';
import { Button } from '@/components/button';
import {
  type AddressSearchPrefill,
  openFirstSuggestion,
  useAddressSearchField,
} from '@/lib/use-address-search-field';

interface AddressSearchProps {
  onSelect: (suggestion: AddressSuggestion) => void;
  prefill?: AddressSearchPrefill | undefined;
  size?: keyof typeof SIZES;
  submitLabel?: string;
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

type SearchField = ReturnType<typeof useAddressSearchField>;

interface FieldProps {
  search: SearchField;
  fieldId: string;
  fieldRef: RefObject<HTMLInputElement | null>;
  sized: (typeof SIZES)[keyof typeof SIZES];
}

function Field({ search, fieldId, fieldRef, sized }: FieldProps) {
  const hintId = useId();
  return (
    <div className="relative min-w-0 flex-1">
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
    </div>
  );
}

interface SubmitRowProps {
  label: string;
  onSubmit: () => void;
  children: ReactNode;
}

function SubmitRow({ label, onSubmit, children }: SubmitRowProps) {
  return (
    <div className="flex flex-col gap-2 min-[720px]:flex-row">
      {children}
      <Button
        variant="primary"
        onMouseDown={(event) => event.preventDefault()}
        onClick={onSubmit}
        className="h-12 justify-center px-6 text-base min-[720px]:h-auto"
      >
        {label}
      </Button>
    </div>
  );
}

export function AddressSearch({
  onSelect,
  prefill,
  size = 'regular',
  submitLabel,
}: AddressSearchProps) {
  const fieldId = useId();
  const fieldRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const search = useAddressSearchField({
    prefill,
    fieldRef,
    listRef,
    onSelect,
  });
  const field = (
    <Field
      search={search}
      fieldId={fieldId}
      fieldRef={fieldRef}
      sized={SIZES[size]}
    />
  );

  return (
    <search className="relative w-full" onBlur={search.onBlur}>
      <label
        htmlFor={fieldId}
        className={
          submitLabel === undefined
            ? 'sr-only'
            : 'mb-2 block text-sm font-semibold text-foreground'
        }
      >
        Rechercher une adresse
      </label>
      {submitLabel === undefined ? (
        field
      ) : (
        <SubmitRow
          label={submitLabel}
          onSubmit={() => openFirstSuggestion(search, fieldRef.current)}
        >
          {field}
        </SubmitRow>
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
