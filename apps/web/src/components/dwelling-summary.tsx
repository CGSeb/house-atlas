import { TriangleAlert } from 'lucide-react';
import { Alert } from '@/components/alert';
import { EnergyLabelBadge } from '@/components/energy-label-badge';

export interface SummaryAlert {
  text: string;
  href: `#${string}`;
  linkLabel: string;
}

export interface SummaryLabel {
  label: string | null;
  missing: string;
  detail?: string | undefined;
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

function EnergyTile({ energy }: { energy: SummaryLabel }) {
  return (
    <div className={`${TILE} col-span-2`}>
      <p className="text-muted">Étiquette énergie</p>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
        <EnergyLabelBadge
          label={energy.label}
          missing={energy.missing}
          size="large"
        />
        {energy.detail === undefined ? null : (
          <p className="font-semibold">{energy.detail}</p>
        )}
      </div>
    </div>
  );
}

function ClimateTile({ climate }: { climate: SummaryLabel }) {
  return (
    <div className={TILE}>
      <p className="text-muted">Étiquette climat</p>
      <p className="mt-1">
        <EnergyLabelBadge
          label={climate.label}
          scale="climate"
          missing={climate.missing}
        />
      </p>
    </div>
  );
}

function FigureTile({ figure }: { figure: SummaryFigure }) {
  const valueStyle =
    figure.missing === true
      ? 'font-medium'
      : 'text-key-figure leading-tight font-semibold tabular-nums';
  return (
    <div className={TILE}>
      <p className="text-muted">{figure.title}</p>
      <p className={`mt-1 ${valueStyle}`}>{figure.value}</p>
      {figure.context === undefined ? null : (
        <p className="mt-0.5 text-muted">{figure.context}</p>
      )}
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
        <EnergyTile energy={energy} />
        <ClimateTile climate={climate} />
        {figures.map((figure) => (
          <FigureTile key={figure.title} figure={figure} />
        ))}
      </div>
    </section>
  );
}
