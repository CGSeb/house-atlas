import type { AddressSuggestion } from '@house-atlas/shared';
import {
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
  useState,
} from 'react';
import { useAddressSuggestions } from '@/lib/use-address-suggestions';

interface AddressSearchFieldOptions {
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
  { fieldRef, listRef }: Omit<AddressSearchFieldOptions, 'onSelect'>,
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

/** State and keyboard behavior of the address field and of its suggestions. */
export function useAddressSearchField({
  fieldRef,
  listRef,
  onSelect,
}: AddressSearchFieldOptions) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const state = useAddressSuggestions(open ? query : '');
  const firstSuggestion =
    state.status === 'ready' ? state.suggestions[0] : undefined;

  const backToField = (): void => {
    setOpen(false);
    fieldRef.current?.focus();
  };

  const choose = (suggestion: AddressSuggestion): void => {
    setQuery(suggestion.label);
    backToField();
    onSelect(suggestion);
  };

  return {
    query,
    state,
    choose,
    change: (value: string): void => {
      setQuery(value);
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
        if (!open) setQuery('');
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
