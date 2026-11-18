import { energyColor } from '@/lib/energy-labels';

interface EnergyLabelBadgeProps {
  label: string | null | undefined;
}

/** An energy label on its official color, or the absence of a published diagnosis. */
export function EnergyLabelBadge({ label }: EnergyLabelBadgeProps) {
  const color =
    label === null || label === undefined ? undefined : energyColor(label);
  if (color === undefined) {
    return <span>Aucun DPE publié</span>;
  }
  return (
    <span
      className="inline-block min-w-6 rounded px-1.5 text-center font-semibold text-black"
      style={{ backgroundColor: color }}
    >
      {label}
    </span>
  );
}
