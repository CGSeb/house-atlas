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

/** State and keyboard behavior of the address field and of its suggestions. */
export function useAddressSearchField({
  fieldRef,
  listRef,
  onSelect,
}: AddressSearchFieldOptions) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const state = useAddressSuggestions(open ? query : '');

  const backToField = (): void => {
    setOpen(false);
    fieldRef.current?.focus();
  };

  return {
    query,
    state,
    change: (value: string): void => {
      setQuery(value);
      setOpen(true);
    },
    choose: (suggestion: AddressSuggestion): void => {
      setQuery(suggestion.label);
      backToField();
      onSelect(suggestion);
    },
    onBlur: ({ currentTarget, relatedTarget }: FocusEvent<HTMLElement>) => {
      const staysInside =
        relatedTarget instanceof Node && currentTarget.contains(relatedTarget);
      if (!staysInside) setOpen(false);
    },
    onFieldKeyDown: (event: KeyboardEvent<HTMLInputElement>): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!open) setQuery('');
        setOpen(false);
        return;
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
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        focusSuggestion(listRef.current, index + 1);
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (index === 0) fieldRef.current?.focus();
        else focusSuggestion(listRef.current, index - 1);
      }
    },
  };
}
