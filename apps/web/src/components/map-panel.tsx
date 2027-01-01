import { type CSSProperties, Fragment, type ReactNode } from 'react';
import { Button } from '@/components/button';
import { useSheetHeight } from '@/lib/use-sheet-height';

interface MapPanelProps {
  selectionKey: string | null;
  children: ReactNode;
}

interface PanelHeaderProps {
  title: string;
  eyebrow?: string;
  eyebrowTone?: 'muted' | 'accent';
  children?: ReactNode;
  onClose?: () => void;
  closeLabel?: string;
}

const EYEBROW_TONES = {
  muted: 'text-muted',
  accent: 'font-semibold text-accent',
} as const;

export function PanelHeader({
  title,
  eyebrow,
  eyebrowTone = 'muted',
  children,
  onClose,
  closeLabel = 'Fermer',
}: PanelHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border px-5 pt-2 pb-3 panel:pt-5">
      <div className="min-w-0">
        {eyebrow === undefined ? null : (
          <p className={`text-sm ${EYEBROW_TONES[eyebrowTone]}`}>{eyebrow}</p>
        )}
        <h2 className="text-section-title leading-tight font-extrabold">
          {title}
        </h2>
        {children}
      </div>
      {onClose === undefined ? null : (
        <Button variant="quiet" onClick={onClose} className="-mr-2 shrink-0">
          {closeLabel}
        </Button>
      )}
    </div>
  );
}

export function PanelBody({ children }: { children: ReactNode }) {
  return (
    <div className="grid content-start gap-4 px-5 pt-4 pb-6 text-sm">
      {children}
    </div>
  );
}

export function PanelHeadline({
  children,
  className = '',
  style,
}: {
  children: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <p
      className={`text-key-figure leading-tight font-extrabold tabular-nums ${className}`}
      style={style}
    >
      {children}
    </p>
  );
}

export function PanelFacts({
  facts,
}: {
  facts: readonly (readonly [string, string, string?])[];
}) {
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-x-3 text-base">
      {facts.map(([term, value, note]) => (
        <Fragment key={term}>
          <dt className="border-t border-border py-2">{term}</dt>
          <dd className="border-t border-border py-2 text-right font-semibold">
            {value}
            {note === undefined ? null : (
              <small className="block text-xs font-normal text-muted">
                {note}
              </small>
            )}
          </dd>
        </Fragment>
      ))}
    </dl>
  );
}

export function PanelSource({ children }: { children: string }) {
  return <p className="text-xs text-muted">{children}</p>;
}

export function MapPanel({ selectionKey, children }: MapPanelProps) {
  const { height, grow } = useSheetHeight(selectionKey);
  return (
    <aside
      aria-label="Panneau de la carte"
      data-height={height}
      className="absolute inset-x-0 bottom-0 z-20 flex flex-col rounded-t-2xl bg-surface-raised text-foreground shadow-[0_-4px_24px_rgb(0_0_0/0.15)] motion-safe:transition-[height] max-panel:data-[height=full]:h-[calc(100%-12px)] max-panel:data-[height=half]:h-1/2 max-panel:data-[height=peek]:h-32 panel:static panel:w-100 panel:shrink-0 panel:rounded-none panel:border-l panel:border-border panel:shadow-none"
    >
      <button
        type="button"
        aria-label="Agrandir ou réduire le panneau"
        onClick={grow}
        className="grid h-6 w-full shrink-0 cursor-pointer place-items-center panel:hidden"
      >
        <span
          aria-hidden="true"
          className="h-1.5 w-10 rounded-full bg-border"
        />
      </button>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </aside>
  );
}
