import { type ReactNode, useId } from 'react';

export interface DrawingRow {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  detailLabelledByLabel?: boolean;
}

function Row({ label, value, detail, detailLabelledByLabel }: DrawingRow) {
  const labelId = useId();
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_fit-content(60%)] gap-x-4 gap-y-1 py-3">
      <dt id={labelId}>{label}</dt>
      <dd
        aria-labelledby={labelId}
        className="text-right font-semibold [overflow-wrap:anywhere]"
      >
        {value}
      </dd>
      {detail === undefined ? null : (
        <dd
          aria-labelledby={detailLabelledByLabel === true ? labelId : undefined}
          className="col-span-2 text-sm text-muted"
        >
          {detail}
        </dd>
      )}
    </div>
  );
}

export function DrawingRows({ rows }: { rows: readonly DrawingRow[] }) {
  return (
    <dl className="divide-y divide-border border-t border-border">
      {rows.map((row) => (
        <Row key={row.label} {...row} />
      ))}
    </dl>
  );
}
