interface NeighbourhoodPriceToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function NeighbourhoodPriceToggle({
  checked,
  onChange,
}: NeighbourhoodPriceToggleProps) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-b-[inherit] border-t border-border bg-surface-raised px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface-sunken">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
        className="size-4 cursor-pointer accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      Prix au m²
    </label>
  );
}
