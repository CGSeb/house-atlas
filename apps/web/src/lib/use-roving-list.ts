import { type KeyboardEvent, useRef, useState } from 'react';

const MOVES: Partial<Record<string, (index: number, last: number) => number>> =
  {
    ArrowDown: (index, last) => Math.min(index + 1, last),
    ArrowUp: (index) => Math.max(index - 1, 0),
    Home: () => 0,
    End: (_index, last) => last,
  };

/**
 * Makes a list of buttons a single tab stop, walked with the arrow keys, Home
 * and End. The tab stop is the last focused item still listed, else the
 * selected one, else the first. Spread `itemProps(id)` on each button.
 */
export function useRovingList(ids: string[], selectedId: string | null) {
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const current =
    [focusedId, selectedId].find((id) => id !== null && ids.includes(id)) ??
    ids[0];

  const move = (event: KeyboardEvent<HTMLElement>): void => {
    const step = MOVES[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = ids[step(ids.indexOf(current ?? ''), ids.length - 1)];
    if (next === undefined) return;
    setFocusedId(next);
    list.current
      ?.querySelector<HTMLElement>(`[data-roving-id="${next}"]`)
      ?.focus();
  };

  const itemProps = (id: string) => ({
    'data-roving-id': id,
    tabIndex: id === current ? 0 : -1,
    onFocus: () => setFocusedId(id),
    onKeyDown: move,
  });

  return { list, itemProps };
}
