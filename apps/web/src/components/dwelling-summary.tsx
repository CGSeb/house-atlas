import { TriangleAlert } from 'lucide-react';
import { Alert } from '@/components/alert';
export interface SummaryAlert {
  text: string;
  href: `#${string}`;
  linkLabel: string;
}

export function DwellingSummary({
  alerts,
}: {
  alerts: readonly SummaryAlert[];
}) {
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
    </section>
  );
}
