import { MousePointer2 } from 'lucide-react';
import Link from 'next/link';
import { buttonStyle } from '@/components/button';
import { EnergyLabelBar } from '@/components/energy-label-bar';
import { PanelBody, PanelHeader } from '@/components/map-panel';
import { PriceFigures } from '@/components/neighbourhood-figures';
import { neighbourhoodLabelsMessage } from '@/components/neighbourhood-energy';
import type { VisibleNeighbourhood } from '@/lib/neighbourhood-map';
import type { NeighbourhoodSummary } from '@/lib/neighbourhood-summary';
import type { DataState } from '@/lib/use-neighbourhood-data';

interface CentreNeighbourhoodProps {
  centre: VisibleNeighbourhood | null | undefined;
  summary: DataState<NeighbourhoodSummary>;
  onBrowseBuildings?: (() => void) | undefined;
}

function BuildingsSkipLink({ onOpen }: { onOpen: () => void }) {
  return (
    <a
      href="#batiments-visibles"
      onClick={(event) => {
        event.preventDefault();
        onOpen();
      }}
      className="sr-only rounded-lg border-2 border-accent px-3 py-2 font-semibold text-foreground focus:not-sr-only"
    >
      Parcourir les bâtiments visibles au clavier
    </a>
  );
}

function Hint() {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-surface-sunken px-3.5 py-3 text-foreground">
      <MousePointer2 aria-hidden className="size-5 shrink-0" />
      <p>
        Cliquez un bâtiment pour voir son étiquette énergie et ouvrir sa fiche.
      </p>
    </div>
  );
}

function CentreFigures({
  code,
  summary,
}: Omit<CentreNeighbourhoodProps, 'centre' | 'onBrowseBuildings'> & {
  code: string;
}) {
  switch (summary.status) {
    case 'loading':
      return null;
    case 'error':
      return (
        <p>
          Les informations de ce quartier sont indisponibles pour le moment.
        </p>
      );
    case 'ready':
      return (
        <>
          <div className="grid grid-cols-2 gap-2">
            <PriceFigures
              prices={{ status: 'ready', data: summary.data.prices }}
            />
          </div>
          <EnergyLabelBar
            energyLabels={summary.data.neighbourhood.energyLabels}
            emptyMessage={neighbourhoodLabelsMessage()}
          />
          <div>
            <Link
              href={`/quartiers/${encodeURIComponent(code)}`}
              className={buttonStyle('primary')}
            >
              Ouvrir la fiche du quartier
            </Link>
          </div>
        </>
      );
  }
}

function centreTitle(centre: VisibleNeighbourhood | null | undefined): string {
  if (centre === undefined) return 'Chargement de la carte…';
  return centre?.name ?? 'Hors du territoire pilote';
}

export function CentreNeighbourhood({
  centre,
  summary,
  onBrowseBuildings,
}: CentreNeighbourhoodProps) {
  return (
    <div>
      <PanelHeader eyebrow="Vous regardez" title={centreTitle(centre)}>
        {centre === null || centre === undefined ? null : (
          <p className="text-sm text-muted">{centre.commune} · quartier IRIS</p>
        )}
      </PanelHeader>
      <PanelBody>
        {onBrowseBuildings === undefined ? null : (
          <BuildingsSkipLink onOpen={onBrowseBuildings} />
        )}
        <Hint />
        {centre === null || centre === undefined ? null : (
          <CentreFigures code={centre.code} summary={summary} />
        )}
      </PanelBody>
    </div>
  );
}
