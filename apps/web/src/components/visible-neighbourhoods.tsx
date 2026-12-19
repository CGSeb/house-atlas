import { EnergyMiniBar } from '@/components/energy-label-bar';
import { PanelBody, PanelHeader } from '@/components/map-panel';
import { plural } from '@/lib/count-format';
import type { VisibleNeighbourhood } from '@/lib/neighbourhood-map';
import { perSqm } from '@/lib/neighbourhood-panel-text';
import {
  type NeighbourhoodSummary,
  priceOf,
} from '@/lib/neighbourhood-summary';
import type { DataState } from '@/lib/use-neighbourhood-data';
import { useRovingList } from '@/lib/use-roving-list';

type SummaryOf = (code: string) => DataState<NeighbourhoodSummary>;

interface VisibleNeighbourhoodsProps {
  neighbourhoods: VisibleNeighbourhood[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
  summaryOf?: SummaryOf;
  communesListed?: boolean;
}

function promptOf(listed: boolean, communesListed: boolean): string {
  if (listed) {
    return 'Cliquez un quartier sur la carte ou dans la liste. Flèches haut et bas pour parcourir.';
  }
  return communesListed
    ? 'Zoomez pour voir les quartiers de ces communes.'
    : 'Aucun quartier à l’écran : zoomez sur le territoire pilote pour voir ses quartiers.';
}

const LOADING = { status: 'loading' } as const;
const noSummary: SummaryOf = () => LOADING;

function HousePrice({ summary }: { summary: NeighbourhoodSummary }) {
  const price = priceOf(summary.prices, 'house');
  if (price === null) return null;
  return (
    <span className="text-right text-muted tabular-nums">
      <span className="sr-only">, </span>
      <small className="block text-xs">
        Maison<span className="sr-only">,</span>
      </small>{' '}
      {perSqm(price.medianPricePerSqm)}
    </span>
  );
}

function Row({
  neighbourhood,
  summary,
}: {
  neighbourhood: VisibleNeighbourhood;
  summary: DataState<NeighbourhoodSummary>;
}) {
  const ready = summary.status === 'ready' ? summary.data : null;
  return (
    <>
      {ready === null ? (
        <span className="w-18" />
      ) : (
        <EnergyMiniBar energyLabels={ready.neighbourhood.energyLabels} />
      )}
      <span className="min-w-0">
        <span className="font-semibold">{neighbourhood.name}</span>
        <span className="sr-only">, </span>
        <small className="block text-xs text-muted">
          {neighbourhood.commune}
          {ready === null
            ? null
            : ` · ${plural(ready.neighbourhood.buildings, 'bâtiment', 'bâtiments')}`}
        </small>
      </span>
      {ready === null ? null : <HousePrice summary={ready} />}
    </>
  );
}

export function VisibleNeighbourhoods({
  neighbourhoods,
  selectedCode,
  onSelect,
  summaryOf = noSummary,
  communesListed = false,
}: VisibleNeighbourhoodsProps) {
  const { list, itemProps } = useRovingList(
    neighbourhoods.map(({ code }) => code),
    selectedCode,
  );

  return (
    <nav aria-label="Quartiers visibles">
      <PanelHeader title="Quartiers visibles">
        <p className="text-sm text-muted">
          {promptOf(neighbourhoods.length > 0, communesListed)}
        </p>
      </PanelHeader>
      <PanelBody>
        <ul ref={list}>
          {neighbourhoods.map((neighbourhood) => (
            <li key={neighbourhood.code}>
              <button
                type="button"
                {...itemProps(neighbourhood.code)}
                aria-current={
                  neighbourhood.code === selectedCode ? 'true' : undefined
                }
                onClick={() => onSelect(neighbourhood.code)}
                className="grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-surface-sunken focus-visible:bg-surface-sunken aria-[current=true]:bg-surface-sunken aria-[current=true]:text-accent"
              >
                <Row
                  neighbourhood={neighbourhood}
                  summary={summaryOf(neighbourhood.code)}
                />
              </button>
            </li>
          ))}
        </ul>
      </PanelBody>
    </nav>
  );
}
