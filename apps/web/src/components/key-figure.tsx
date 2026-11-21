interface KeyFigureProps {
  label: string;
  value: string;
  unit?: string | undefined;
  context?: string | undefined;
}

export function KeyFigure({ label, value, unit, context }: KeyFigureProps) {
  return (
    <div className="rounded-xl border border-border bg-surface-raised px-4 py-3.5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-key-figure leading-tight font-semibold tabular-nums">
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
