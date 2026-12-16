interface KeyFigureProps {
  label: string;
  value: string;
  unit?: string | undefined;
  context?: string | undefined;
  missing?: boolean | undefined;
}

const VALUE_STYLE = 'text-key-figure leading-tight font-semibold tabular-nums';
const MISSING_VALUE_STYLE = 'text-sm font-medium';

export function KeyFigure({
  label,
  value,
  unit,
  context,
  missing,
}: KeyFigureProps) {
  return (
    <div className="rounded-xl border border-border bg-surface-raised px-4 py-3.5">
      <p className="text-sm text-muted">{label}</p>
      <p
        className={`mt-1 ${missing === true ? MISSING_VALUE_STYLE : VALUE_STYLE}`}
      >
        {value}
        {unit === undefined ? null : (
          <span className="ml-1 text-base font-medium">{unit}</span>
        )}
      </p>
      {context === undefined ? null : (
        <p className="mt-0.5 text-sm text-muted">{context}</p>
      )}
    </div>
  );
}
