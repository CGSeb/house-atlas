import { type KeyboardEvent, useRef, useState } from 'react';

interface VisibleNeighbourhoodsProps {
  neighbourhoods: { code: string; name: string; commune: string }[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
}

const MOVES: Partial<Record<string, (index: number, last: number) => number>> =
  {
    ArrowDown: (index, last) => Math.min(index + 1, last),
    ArrowUp: (index) => Math.max(index - 1, 0),
    Home: () => 0,
    End: (_index, last) => last,
  };

/**
 * The neighbourhoods drawn on the map, as buttons: the keyboard way to select
 * one. However long, the list is a single tab stop walked with the arrow keys.
 */
export function VisibleNeighbourhoods({
  neighbourhoods,
  selectedCode,
  onSelect,
}: VisibleNeighbourhoodsProps) {
  const [focusedCode, setFocusedCode] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const codes = neighbourhoods.map(({ code }) => code);
  const current =
    [focusedCode, selectedCode].find(
      (code) => code !== null && codes.includes(code),
    ) ?? codes[0];

  const move = (event: KeyboardEvent<HTMLButtonElement>): void => {
    const step = MOVES[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = codes[step(codes.indexOf(current ?? ''), codes.length - 1)];
    if (next === undefined) return;
    setFocusedCode(next);
    list.current
      ?.querySelector<HTMLButtonElement>(`[data-code="${next}"]`)
      ?.focus();
  };

  if (neighbourhoods.length === 0) return null;
  return (
    <nav
      aria-label="Quartiers visibles"
      className="absolute top-28 right-2 z-10 max-h-[40%] w-56 overflow-y-auto rounded-lg border border-border bg-surface-raised p-3 text-sm text-foreground shadow-lg"
    >
      <h2 className="font-semibold">Quartiers visibles</h2>
      <p className="text-xs text-muted">Flèches haut et bas pour parcourir.</p>
      <ul ref={list} className="mt-1">
        {neighbourhoods.map(({ code, name, commune }) => (
          <li key={code}>
            <button
              type="button"
              data-code={code}
              tabIndex={code === current ? 0 : -1}
              aria-current={code === selectedCode ? 'true' : undefined}
              onClick={() => onSelect(code)}
              onFocus={() => setFocusedCode(code)}
              onKeyDown={move}
              className="w-full rounded px-1 py-0.5 text-left underline-offset-2 hover:underline aria-[current=true]:font-semibold aria-[current=true]:text-accent"
            >
              {name} <span className="text-muted">– {commune}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
