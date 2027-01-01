import {
  ADDRESS_QUERY_MIN_LENGTH,
  type AddressSuggestion,
} from '@house-atlas/shared';
import {
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
  useCallback,
  useState,
} from 'react';
import { useAddressSuggestions } from '@/lib/use-address-suggestions';
import { otherAddresses } from '@/lib/use-building-selection';

/** What the map writes in the field when a building is clicked. */
export interface AddressSearchPrefill {
  query: string;
  hint: string | null;
}

interface AddressSearchFieldOptions {
  prefill?: AddressSearchPrefill | undefined;
  fieldRef: RefObject<HTMLInputElement | null>;
  listRef: RefObject<HTMLUListElement | null>;
  onSelect: (suggestion: AddressSuggestion) => void;
}

const FIRST_SUGGESTION_BY_KEY: Record<string, number> = {
  ArrowDown: 0,
  ArrowUp: -1,
};

function focusSuggestion(list: HTMLUListElement | null, index: number): void {
  const buttons = [...(list?.querySelectorAll('button') ?? [])];
  buttons.at(index % buttons.length)?.focus();
}

function moveFromSuggestion(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  {
    fieldRef,
    listRef,
  }: Pick<AddressSearchFieldOptions, 'fieldRef' | 'listRef'>,
): void {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    focusSuggestion(listRef.current, index + 1);
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault();
    if (index === 0) fieldRef.current?.focus();
    else focusSuggestion(listRef.current, index - 1);
  }
}

function useFieldText(prefill: AddressSearchPrefill | undefined) {
  const [query, setQuery] = useState(prefill?.query ?? '');
  const [hint, setHint] = useState(prefill?.hint ?? null);
  const write = (value: string): void => {
    setQuery(value);
    setHint(null);
  };
  return { query, hint, write };
}

/**
 * The addresses of the building last picked on the map, as the search field
 * shows them. `key` changes with each pick, so that the field, given it as its
 * React key, starts again from `prefill`.
 */
export function useSearchPrefill() {
  const [written, setWritten] = useState<{
    key: number;
    prefill?: AddressSearchPrefill;
  }>({ key: 0 });
  const showAddresses = useCallback((addresses: AddressSuggestion[]): void => {
    const prefill = {
      query: addresses[0]?.label ?? '',
      hint: otherAddresses(addresses),
    };
    setWritten(({ key }) => ({ key: key + 1, prefill }));
  }, []);
  return { ...written, showAddresses };
}

/** State and keyboard behavior of the address field and of its suggestions. */
export function useAddressSearchField({
  prefill,
  fieldRef,
  listRef,
  onSelect,
}: AddressSearchFieldOptions) {
  const { query, hint, write } = useFieldText(prefill);
  const [open, setOpen] = useState(false);
  const state = useAddressSuggestions(open ? query : '');
  const firstSuggestion =
    state.status === 'ready' ? state.suggestions[0] : undefined;

  const backToField = (): void => {
    setOpen(false);
    fieldRef.current?.focus();
  };

  const choose = (suggestion: AddressSuggestion): void => {
    write(suggestion.label);
    backToField();
    onSelect(suggestion);
  };

  return {
    query,
    hint,
    state,
    choose,
    change: (value: string): void => {
      write(value);
      setOpen(true);
    },
    reopen: (): void => setOpen(true),
    onBlur: ({ currentTarget, relatedTarget }: FocusEvent<HTMLElement>) => {
      const staysInside =
        relatedTarget instanceof Node && currentTarget.contains(relatedTarget);
      // Switching window blurs the page too: the focus must find its suggestion on return.
      if (!staysInside && document.hasFocus()) setOpen(false);
    },
    onFieldKeyDown: (event: KeyboardEvent<HTMLInputElement>): void => {
      if (event.key === 'Enter' && firstSuggestion !== undefined) {
        choose(firstSuggestion);
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!open) write('');
        setOpen(false);
      }
      const index = FIRST_SUGGESTION_BY_KEY[event.key];
      if (index === undefined) return;
      event.preventDefault();
      setOpen(true);
      focusSuggestion(listRef.current, index);
    },
    onSuggestionKeyDown: (
      event: KeyboardEvent<HTMLButtonElement>,
      index: number,
    ): void => {
      if (event.key === 'Escape') backToField();
      moveFromSuggestion(event, index, { fieldRef, listRef });
    },
  };
}

export function openFirstSuggestion(
  search: ReturnType<typeof useAddressSearchField>,
  field: HTMLInputElement | null,
): void {
  const first =
    search.state.status === 'ready' ? search.state.suggestions[0] : undefined;
  if (first !== undefined) {
    search.choose(first);
    return;
  }
  field?.focus();
  if (search.query.trim().length >= ADDRESS_QUERY_MIN_LENGTH) search.reopen();
}
