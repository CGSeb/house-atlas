import { type LabelScale, labelColors } from '@/lib/energy-labels';
import { MISSING } from '@/lib/missing-data';

interface EnergyLabelBadgeProps {
  label: string | null | undefined;
  scale?: LabelScale;
  missing?: string;
}

/** A DPE label, energy or climate, on its official color, or the absence of a published diagnosis. */
export function EnergyLabelBadge({
  label,
  scale = 'energy',
  missing = MISSING.diagnosis,
}: EnergyLabelBadgeProps) {
  const colors =
    label === null || label === undefined
      ? undefined
      : labelColors(label, scale);
  if (colors === undefined) {
    return <span>{missing}</span>;
  }
  return (
    <span
      className="inline-block min-w-6 rounded px-1.5 text-center font-semibold"
      style={{ backgroundColor: colors.background, color: colors.text }}
    >
      {label}
    </span>
  );
}
