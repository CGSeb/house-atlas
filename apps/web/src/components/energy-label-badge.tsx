import { type LabelScale, labelColors } from '@/lib/energy-labels';
import { MISSING } from '@/lib/missing-data';

interface EnergyLabelBadgeProps {
  label: string | null | undefined;
  scale?: LabelScale;
  missing?: string;
  size?: keyof typeof SIZES;
}

const SIZES = {
  regular: 'min-w-6 rounded px-1.5',
  large: 'min-w-12 rounded-lg px-3 py-1 text-key-figure leading-tight',
} as const;

/** A DPE label, energy or climate, on its official color, or the absence of a published diagnosis. */
export function EnergyLabelBadge({
  label,
  scale = 'energy',
  missing = MISSING.diagnosis,
  size = 'regular',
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
      className={`inline-block text-center font-extrabold ${SIZES[size]}`}
      style={{ backgroundColor: colors.background, color: colors.text }}
    >
      {label}
    </span>
  );
}
