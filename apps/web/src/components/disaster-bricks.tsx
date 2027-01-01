import { formatWholeNumber } from '@/lib/count-format';

interface DisasterBricksRow {
  name: string;
  count: number;
  end?: string | undefined;
}

interface DisasterBricksProps {
  rows: readonly DisasterBricksRow[];
}

const MAX_BRICKS = 30;

export function brickCount(count: number): number {
  if (!Number.isFinite(count)) return 0;
  return Math.min(MAX_BRICKS, Math.max(0, Math.floor(count)));
}

function Row({ name, count, end }: DisasterBricksRow) {
  return (
    <div className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] items-start gap-x-4 min-[720px]:grid-cols-[minmax(0,10rem)_minmax(0,1fr)]">
      <dt>{name}</dt>
      <dd className="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-1">
        {Array.from({ length: brickCount(count) }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            data-part="brick"
            className="inline-block h-6 w-3 bg-soil-middle"
          />
        ))}
        <span className="ms-1">
          <strong className="font-extrabold tabular-nums">
            {formatWholeNumber(count)}
          </strong>
          {end !== undefined && end !== '' && `, ${end}`}
        </span>
      </dd>
    </div>
  );
}

export function DisasterBricks({ rows }: DisasterBricksProps) {
  return (
    <dl className="flex flex-col gap-3 text-foreground">
      {rows.map((row) => (
        <Row key={row.name} {...row} />
      ))}
    </dl>
  );
}
