import { useRovingList } from '@/lib/use-roving-list';

interface VisibleNeighbourhoodsProps {
  neighbourhoods: { code: string; name: string; commune: string }[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
}

/**
 * The neighbourhoods drawn on the map, as buttons: the keyboard way to select
 * one. However long, the list is a single tab stop walked with the arrow keys.
 */
export function VisibleNeighbourhoods({
  neighbourhoods,
  selectedCode,
  onSelect,
}: VisibleNeighbourhoodsProps) {
  const { list, itemProps } = useRovingList(
    neighbourhoods.map(({ code }) => code),
    selectedCode,
  );

  if (neighbourhoods.length === 0) return null;
  return (
    <nav
      aria-label="Quartiers visibles"
      className="shrink overflow-y-auto rounded-lg border border-border bg-surface-raised p-3 text-sm text-foreground shadow-lg"
    >
      <h2 className="font-semibold">Quartiers visibles</h2>
      <p className="text-xs text-muted">Flèches haut et bas pour parcourir.</p>
      <ul ref={list} className="mt-1">
        {neighbourhoods.map(({ code, name, commune }) => (
          <li key={code}>
            <button
              type="button"
              {...itemProps(code)}
              aria-current={code === selectedCode ? 'true' : undefined}
              onClick={() => onSelect(code)}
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
