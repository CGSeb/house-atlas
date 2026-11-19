interface VisibleNeighbourhoodsProps {
  neighbourhoods: { code: string; name: string }[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
}

/** Beyond this, the list would be too long to walk through with the keyboard. */
const MAX_LISTED = 30;

/** The neighbourhoods drawn on the map, as buttons: the keyboard way to select one. */
export function VisibleNeighbourhoods({
  neighbourhoods,
  selectedCode,
  onSelect,
}: VisibleNeighbourhoodsProps) {
  if (neighbourhoods.length === 0) return null;
  const listed = neighbourhoods.slice(0, MAX_LISTED);
  return (
    <nav
      aria-label="Quartiers visibles"
      className="absolute top-28 right-2 z-10 max-h-[40%] w-52 overflow-y-auto rounded-lg border border-border bg-surface-raised p-3 text-sm text-foreground shadow-lg"
    >
      <h2 className="font-semibold">Quartiers visibles</h2>
      <ul className="mt-1">
        {listed.map(({ code, name }) => (
          <li key={code}>
            <button
              type="button"
              aria-pressed={code === selectedCode}
              onClick={() => onSelect(code)}
              className="w-full rounded px-1 py-0.5 text-left underline-offset-2 hover:underline aria-pressed:font-semibold aria-pressed:text-accent"
            >
              {name}
            </button>
          </li>
        ))}
      </ul>
      {neighbourhoods.length > MAX_LISTED ? (
        <p className="mt-1 text-muted">
          {neighbourhoods.length - MAX_LISTED} autres : zoomez pour les lister.
        </p>
      ) : null}
    </nav>
  );
}
