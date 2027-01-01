import { formatWholeNumber } from '@/lib/count-format';

interface DistributionRow {
  label: string;
  count: number;
  color?: string | undefined;
}

interface DistributionChartProps {
  title: string;
  /** What the counts are, in the plural, for instance `DPE`. */
  unit: string;
  total: number;
  rows: DistributionRow[];
  /** Shown instead of the chart when the total is zero. */
  emptyMessage?: string;
}

const percentOf = (count: number, total: number): number =>
  Math.round((count / total) * 100);

/** Exact width, at least one percent, so that a small share still shows a bar. */
function barWidth(count: number, total: number): string {
  if (count === 0) return '0%';
  return `${Math.max((count / total) * 100, 1)}%`;
}

function shareOf(count: number, total: number): string {
  const percent = percentOf(count, total);
  return count > 0 && percent === 0 ? '< 1 %' : `${percent} %`;
}

/**
 * Each row reads as a line of text — its label and its count — with the bar
 * drawn below it, on the full width of the chart.
 */
export function DistributionChart({
  title,
  unit,
  total,
  rows,
  emptyMessage,
}: DistributionChartProps) {
  if (total === 0) {
    return (
      <div className="mt-3">
        <h3 className="font-semibold">{title}</h3>
        {emptyMessage === undefined ? null : (
          <p className="mt-1 text-muted">{emptyMessage}</p>
        )}
      </div>
    );
  }
  return (
    <div className="mt-3">
      <h3 className="font-semibold">
        {title}{' '}
        <span className="font-normal text-muted">
          (sur {formatWholeNumber(total)} {unit})
        </span>
      </h3>
      <ul>
        {rows.map(({ label, count, color }) => (
          <li key={label} className="mt-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="min-w-0">{label}</span>
              <span className="shrink-0 tabular-nums">
                {formatWholeNumber(count)} ({shareOf(count, total)})
              </span>
            </div>
            <div
              aria-hidden="true"
              className={`h-3 rounded-sm ${color === undefined ? 'bg-foreground' : ''}`}
              style={{
                width: barWidth(count, total),
                backgroundColor: color,
              }}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
