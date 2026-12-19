import type { AddressSuggestion } from '@house-atlas/shared';
import type { KeyboardEvent, Ref } from 'react';
import type { AddressSuggestionsState } from '@/lib/use-address-suggestions';

interface AddressSearchResultsProps {
  listRef?: Ref<HTMLUListElement>;
  state: AddressSuggestionsState;
  onSelect: (suggestion: AddressSuggestion) => void;
  onSuggestionKeyDown: (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => void;
}

function messageFor(state: AddressSuggestionsState): string | null {
  switch (state.status) {
    case 'idle':
      return null;
    case 'loading':
      return 'Recherche en cours…';
    case 'error':
      return "La recherche d'adresse est indisponible pour le moment. La carte reste utilisable.";
    case 'ready':
      return state.suggestions.length === 0 ? 'Aucune adresse trouvée' : null;
  }
}

function countFor(count: number): string {
  return count === 1 ? '1 adresse proposée' : `${count} adresses proposées`;
}

/** The suggestions under the search field, or what explains their absence. */
export function AddressSearchResults({
  listRef,
  state,
  onSelect,
  onSuggestionKeyDown,
}: AddressSearchResultsProps) {
  const suggestions = state.status === 'ready' ? state.suggestions : [];
  const message = messageFor(state);

  return (
    <>
      {suggestions.length === 0 ? null : (
        <ul
          ref={listRef}
          aria-label="Adresses proposées"
          className="mt-1 max-h-[50dvh] overflow-y-auto rounded-lg border border-border bg-surface-raised py-1 text-sm text-foreground shadow-lg"
        >
          {suggestions.map((suggestion, index) => (
            <li key={suggestion.id}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onSelect(suggestion)}
                onKeyDown={(event) => onSuggestionKeyDown(event, index)}
                className="w-full cursor-pointer px-3 py-2 text-left hover:underline focus:bg-surface-sunken focus:text-accent focus:underline"
              >
                {suggestion.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      <output className="block">
        {message === null ? null : (
          <span className="mt-1 block rounded-lg border border-border bg-surface-raised px-3 py-2 text-sm text-foreground shadow-lg">
            {message}
          </span>
        )}
        {suggestions.length === 0 ? null : (
          <span className="sr-only">{countFor(suggestions.length)}</span>
        )}
      </output>
    </>
  );
}
