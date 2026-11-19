interface DistributionRow {
  label: string;
  count: number;
  /** Bar color; the accent color when absent. */
  color?: string | undefined;
}

interface DistributionChartProps {
  title: string;
  /** What the counts are, in the plural, for instance `DPE`. */
  unit: string;
  total: number;
  rows: DistributionRow[];
  /** Shown instead of the chart when the total is zero. */
  emptyMessage: string;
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
 * Horizontal bars drawn inside a table: the table is the text alternative of
 * the chart, and the bars repeat its numbers for the eye.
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
        <h3 className="font-medium">{title}</h3>
        <p className="mt-1 text-muted">{emptyMessage}</p>
      </div>
    );
  }
  return (
    <table className="mt-3 w-full border-collapse text-left">
      <caption className="text-left font-medium">
        {title}{' '}
        <span className="font-normal text-muted">
          (sur {total} {unit})
        </span>
      </caption>
      <tbody>
        {rows.map(({ label, count, color }) => (
          <tr key={label}>
            <th
              scope="row"
              className="py-0.5 pr-2 font-normal whitespace-nowrap"
            >
              {label}
            </th>
            <td className="w-full py-0.5" aria-hidden="true">
              <div
                className={`h-3 rounded-sm ${color === undefined ? 'bg-accent' : ''}`}
                style={{
                  width: barWidth(count, total),
                  backgroundColor: color,
                }}
              />
            </td>
            <td className="py-0.5 pl-2 text-right whitespace-nowrap tabular-nums">
              {count} ({shareOf(count, total)})
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
