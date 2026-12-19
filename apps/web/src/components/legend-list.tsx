import type { LegendRow } from '@/lib/drawing-legends';

interface LegendListProps {
  rows: readonly LegendRow[];
  selected: string | undefined;
  onChoose: (id: string) => void;
}

function explanationIndent({ number, color }: LegendRow): string {
  if (number !== undefined) return color === undefined ? 'pl-13' : 'pl-19';
  return color === undefined ? 'pl-5' : 'pl-11';
}

function RowLabel({ row }: { row: LegendRow }) {
  return (
    <>
      {row.number !== undefined && (
        <span className="w-5 shrink-0 font-extrabold tabular-nums">
          {row.number}{' '}
        </span>
      )}
      {row.color !== undefined && (
        <span
          aria-hidden
          className="mt-1.5 size-3 shrink-0 rounded-full border border-foreground"
          style={{ backgroundColor: row.color }}
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="block">{row.name}</span>
        {row.category !== undefined && (
          <span className="block text-xs leading-5 text-muted">
            {' '}
            {row.category}
          </span>
        )}
      </span>{' '}
      <span className="max-w-[50%] text-right font-extrabold wrap-break-word">
        {row.value}
      </span>
    </>
  );
}

export function LegendList({ rows, selected, onChoose }: LegendListProps) {
  return (
    <ul className="border-t border-border">
      {rows.map((row) => {
        const pressed = row.id === selected;
        return (
          <li
            key={row.id}
            className={`border-b border-border ${pressed ? 'bg-surface-sunken' : 'bg-surface-raised'}`}
          >
            <button
              type="button"
              aria-pressed={pressed}
              onClick={() => onChoose(row.id)}
              className="flex w-full cursor-pointer items-start gap-3 px-5 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
            >
              <RowLabel row={row} />
            </button>
            {pressed && (
              <div
                className={`space-y-2 pr-5 pb-3 text-sm leading-6 ${explanationIndent(row)}`}
              >
                {row.explanation}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
