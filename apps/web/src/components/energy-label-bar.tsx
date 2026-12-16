import type { Neighbourhood } from '@house-atlas/shared';
import { formatWholeNumber } from '@/lib/count-format';
import { NO_LABEL_COLOR, energyColor } from '@/lib/energy-labels';

type EnergyLabels = Neighbourhood['energyLabels'];

interface EnergyLabelBarProps {
  energyLabels: EnergyLabels;
  emptyMessage: string;
}

function shareOf(count: number, total: number): string {
  const percent = Math.round((count / total) * 100);
  return count > 0 && percent === 0 ? '< 1 %' : `${percent} %`;
}

function Segments({ energyLabels }: { energyLabels: EnergyLabels }) {
  const { diagnoses, counts } = energyLabels;
  return counts
    .filter(({ count }) => count > 0)
    .map(({ label, count }) => (
      <span
        key={label}
        className="h-full"
        style={{
          width: `${(count / diagnoses) * 100}%`,
          backgroundColor: energyColor(label),
        }}
      />
    ));
}

export function EnergyLabelBar({
  energyLabels,
  emptyMessage,
}: EnergyLabelBarProps) {
  const { diagnoses, counts } = energyLabels;
  if (diagnoses === 0) {
    return <p className="text-sm text-muted">{emptyMessage}</p>;
  }
  return (
    <figure className="text-sm">
      <figcaption className="mb-2 font-semibold">
        Étiquettes énergie{' '}
        <span className="font-normal text-muted">
          sur {formatWholeNumber(diagnoses)} DPE
        </span>
      </figcaption>
      <div
        aria-hidden="true"
        className="flex h-4 overflow-hidden rounded-sm bg-surface-sunken"
      >
        <Segments energyLabels={energyLabels} />
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 tabular-nums">
        {counts.map(({ label, count }) => (
          <li key={label}>
            <span className="font-semibold">{label}</span>{' '}
            {formatWholeNumber(count)} ({shareOf(count, diagnoses)})
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function EnergyMiniBar({
  energyLabels,
}: {
  energyLabels: EnergyLabels;
}) {
  return (
    <span
      aria-hidden="true"
      className="flex h-2 w-18 shrink-0 overflow-hidden rounded-sm"
      style={{ backgroundColor: NO_LABEL_COLOR }}
    >
      {energyLabels.diagnoses === 0 ? null : (
        <Segments energyLabels={energyLabels} />
      )}
    </span>
  );
}
