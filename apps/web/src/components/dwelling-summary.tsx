import { TriangleAlert } from 'lucide-react';
import { Alert } from '@/components/alert';
import { EnergyLabelBadge } from '@/components/energy-label-badge';
import { KeyFigure } from '@/components/key-figure';
import { type LabelScale, labelColors } from '@/lib/energy-labels';

export interface SummaryAlert {
  text: string;
  href: `#${string}`;
  linkLabel: string;
}

export interface LabelDistribution {
  counts: readonly { letter: string; count: number }[];
  name: string;
}

export interface SummaryLabel {
  label: string | null;
  missing: string;
  detail?: string | undefined;
  distribution?: LabelDistribution | undefined;
}

export interface SummaryFigure {
  title: string;
  value: string;
  missing?: boolean | undefined;
  context?: string | undefined;
}

interface DwellingSummaryProps {
  alerts: readonly SummaryAlert[];
  energy: SummaryLabel;
  climate: SummaryLabel;
  figures: readonly SummaryFigure[];
}

const TILE =
  'rounded-xl border border-border bg-surface-raised px-4 py-3.5 text-sm';

function LabelPills({
  distribution,
  scale,
}: {
  distribution: LabelDistribution;
  scale: LabelScale;
}) {
  return (
    <span className="flex flex-wrap gap-1.5">
      <span className="sr-only">{distribution.name}</span>
      {distribution.counts.map(({ letter, count }) => {
        const colors = labelColors(letter, scale);
        return (
          <span
            key={letter}
            aria-hidden="true"
            className="inline-block rounded-md px-2 py-0.5 text-base font-extrabold whitespace-nowrap tabular-nums"
            style={{ backgroundColor: colors?.background, color: colors?.text }}
          >
            {count} {letter}
          </span>
        );
      })}
    </span>
  );
}

function LabelTile({
  title,
  value,
  scale,
  wide,
}: {
  title: string;
  value: SummaryLabel;
  scale: LabelScale;
  wide: boolean;
}) {
  return (
    <div className={wide ? `${TILE} col-span-2` : TILE}>
      <p className="text-muted">{title}</p>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
        {value.distribution === undefined ? (
          <EnergyLabelBadge
            label={value.label}
            scale={scale}
            missing={value.missing}
            size={wide ? 'large' : 'regular'}
          />
        ) : (
          <LabelPills distribution={value.distribution} scale={scale} />
        )}
        {value.detail === undefined ? null : (
          <p className="font-semibold">{value.detail}</p>
        )}
      </div>
    </div>
  );
}

export function DwellingSummary({
  alerts,
  energy,
  climate,
  figures,
}: DwellingSummaryProps) {
  return (
    <section aria-label="En bref" className="space-y-3">
      {alerts.length === 0 ? null : (
        <ul aria-label="Alertes" className="space-y-2">
          {alerts.map((alert) => (
            <li key={alert.href + alert.text}>
              <Alert
                icon={TriangleAlert}
                link={{ href: alert.href, label: alert.linkLabel }}
              >
                {alert.text}
              </Alert>
            </li>
          ))}
        </ul>
      )}
      <div className="grid grid-cols-2 gap-3 min-[720px]:grid-cols-3 min-[1100px]:grid-cols-6">
        <LabelTile
          title="Étiquette énergie"
          value={energy}
          scale="energy"
          wide
        />
        <LabelTile
          title="Étiquette climat"
          value={climate}
          scale="climate"
          wide={false}
        />
        {figures.map((figure) => (
          <KeyFigure
            key={figure.title}
            label={figure.title}
            value={figure.value}
            missing={figure.missing}
            context={figure.context}
          />
        ))}
      </div>
    </section>
  );
}
