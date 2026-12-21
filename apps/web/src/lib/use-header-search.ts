import { type AddressSuggestion } from '@house-atlas/shared';
import {
  type AddressSuggestionsState,
  useAddressSuggestions,
} from '@/lib/use-address-suggestions';
import {
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

function focusSuggestion(list: HTMLUListElement | null, index: number): void {
  const buttons = [...(list?.querySelectorAll('button') ?? [])];
  buttons.at(index % buttons.length)?.focus();
}

const FIELD_ARROW_TARGET: Record<string, number> = {
  ArrowDown: 0,
  ArrowUp: -1,
};

interface SearchContext {
  state: AddressSuggestionsState;
  listRef: RefObject<HTMLUListElement | null>;
  fieldRef: RefObject<HTMLInputElement | null>;
  close: () => void;
  choose: (suggestion: AddressSuggestion) => void;
}

function fieldKeyDown(
  event: KeyboardEvent<HTMLInputElement>,
  context: SearchContext,
): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    context.close();
    return;
  }
  if (event.key === 'Enter') {
    const first =
      context.state.status === 'ready'
        ? context.state.suggestions[0]
        : undefined;
    if (first !== undefined) context.choose(first);
    return;
  }
  const target = FIELD_ARROW_TARGET[event.key];
  if (target === undefined) return;
  event.preventDefault();
  focusSuggestion(context.listRef.current, target);
}

function suggestionKeyDown(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  context: SearchContext,
): void {
  if (event.key === 'Escape') {
    context.close();
    return;
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    focusSuggestion(context.listRef.current, index + 1);
    return;
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault();
    if (index === 0) context.fieldRef.current?.focus();
    else focusSuggestion(context.listRef.current, index - 1);
  }
}

function focusLeft(
  event: FocusEvent<HTMLElement>,
  scope: HTMLElement | null,
  trigger: HTMLButtonElement | null,
  cancel: () => void,
): void {
  const related = event.relatedTarget;
  if (related === trigger) return;
  if (scope !== null && related instanceof Node && scope.contains(related)) {
    return;
  }
  cancel();
}

function useOpenSideEffects(
  open: boolean,
  fieldRef: RefObject<HTMLInputElement | null>,
  scopeRef: RefObject<HTMLDivElement | null>,
  cancel: () => void,
): void {
  useEffect(() => {
    if (open) fieldRef.current?.focus();
  }, [open, fieldRef]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent): void => {
      const scope = scopeRef.current;
      if (scope === null) return;
      if (event.target instanceof Node && scope.contains(event.target)) return;
      cancel();
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, cancel, scopeRef]);
}

export function useHeaderSearch(
  onSelect: (suggestion: AddressSuggestion) => void,
) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const scopeRef = useRef<HTMLDivElement>(null);
  const state = useAddressSuggestions(open ? query : '');

  const cancel = useCallback((): void => {
    setOpen(false);
    setQuery('');
  }, []);

  const close = useCallback((): void => {
    cancel();
    triggerRef.current?.focus();
  }, [cancel]);

  const choose = useCallback(
    (suggestion: AddressSuggestion): void => {
      close();
      onSelect(suggestion);
    },
    [close, onSelect],
  );

  useOpenSideEffects(open, fieldRef, scopeRef, cancel);

  const context: SearchContext = { state, listRef, fieldRef, close, choose };

  return {
    open,
    query,
    state,
    triggerRef,
    fieldRef,
    listRef,
    scopeRef,
    show: (): void => setOpen(true),
    close,
    choose,
    change: (value: string): void => setQuery(value),
    onFieldKeyDown: (event: KeyboardEvent<HTMLInputElement>): void =>
      fieldKeyDown(event, context),
    onSuggestionKeyDown: (
      event: KeyboardEvent<HTMLButtonElement>,
      index: number,
    ): void => suggestionKeyDown(event, index, context),
    onBlur: (event: FocusEvent<HTMLElement>): void =>
      focusLeft(event, scopeRef.current, triggerRef.current, cancel),
  };
}
