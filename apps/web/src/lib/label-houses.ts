import { ENERGY_LABELS, type Neighbourhood } from '@house-atlas/shared';
import { plural } from '@/lib/count-format';
import { labelShare } from '@/lib/energy-labels';

type EnergyLabels = Neighbourhood['energyLabels'];

export interface LabelHouse {
  label: (typeof ENERGY_LABELS)[number];
  count: number;
  wall: number;
  reading: string;
}

export function labelHouses({ diagnoses, counts }: EnergyLabels): LabelHouse[] {
  const countOf = (label: string): number =>
    counts
      .filter((entry) => entry.label === label)
      .reduce((total, entry) => total + entry.count, 0);
  const tallest = Math.max(0, ...ENERGY_LABELS.map(countOf));
  return ENERGY_LABELS.map((label) => {
    const count = countOf(label);
    return {
      label,
      count,
      wall: tallest > 0 ? count / tallest : 0,
      reading: `Étiquette ${label} : ${plural(count, 'diagnostic', 'diagnostics')}, ${labelShare(count, diagnoses)}`,
    };
  });
}
