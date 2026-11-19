import {
  ADDRESS_QUERY_MIN_LENGTH,
  AddressSearchResponseSchema,
  type AddressSuggestion,
} from '@house-atlas/shared';
import { useEffect, useState } from 'react';

const DEBOUNCE_MS = 200;

export type AddressSuggestionsState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; suggestions: AddressSuggestion[] }
  | { status: 'error' };

const IDLE: AddressSuggestionsState = { status: 'idle' };
const LOADING: AddressSuggestionsState = { status: 'loading' };

async function fetchSuggestions(
  query: string,
  signal: AbortSignal,
): Promise<AddressSuggestion[]> {
  const params = new URLSearchParams({ q: query });
  const response = await fetch(`/addresses/search?${params}`, { signal });
  if (!response.ok) {
    throw new Error(`Address search answered ${response.status}`);
  }
  return AddressSearchResponseSchema.parse(await response.json()).suggestions;
}

/** Suggestions for what the user typed, once the typing pauses; only the latest query counts. */
export function useAddressSuggestions(rawQuery: string) {
  const query = rawQuery.trim();
  const searchable = query.length >= ADDRESS_QUERY_MIN_LENGTH;
  const [settled, setSettled] = useState<{
    query: string;
    state: AddressSuggestionsState;
  } | null>(null);

  useEffect(() => {
    if (!searchable) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchSuggestions(query, controller.signal).then(
        (suggestions) =>
          setSettled({ query, state: { status: 'ready', suggestions } }),
        () => {
          if (!controller.signal.aborted) {
            setSettled({ query, state: { status: 'error' } });
          }
        },
      );
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchable]);

  if (!searchable) return IDLE;
  return settled?.query === query ? settled.state : LOADING;
}
