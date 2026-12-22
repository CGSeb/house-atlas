import {
  type DwellingIris,
  MIN_SALES,
  type Neighbourhood,
  type NeighbourhoodPrices,
  type NeighbourhoodRents,
  type PropertyType,
} from '@house-atlas/shared';
import Link from 'next/link';
import { buttonStyle } from '@/components/button';
import type { DrawingColumn } from '@/components/drawing-columns';
import type { DrawingRow } from '@/components/drawing-rows';
import { neighbourhoodLabelsMessage } from '@/components/neighbourhood-energy';
import { plural } from '@/lib/count-format';
import {
  HEAT_ISLAND_SHEET_LEVELS,
  heatIslandIntensity,
} from '@/lib/heat-island';
import { perSqm } from '@/lib/neighbourhood-panel-text';
import { priceOf } from '@/lib/neighbourhood-summary';
import { NO_RENT_ESTIMATE, rentPerSqmOf } from '@/lib/rent-per-sqm';
import type { DataState } from '@/lib/use-neighbourhood-data';
import type { NeighbourhoodBlockState } from './use-neighbourhood-block';

interface PriceLegendText {
  name: string;
  value: string;
  explanation: string;
}

const LEGEND_NAME: Record<PropertyType, string> = {
  house: 'Prix d’une maison',
  apartment: 'Prix d’un appartement',
};

const THINGS: Record<PropertyType, string> = {
  house: 'de maisons',
  apartment: 'd’appartements',
};

function areaWords(commune: boolean): { of: string; in: string } {
  return commune
    ? { of: 'de la commune', in: 'de la commune' }
    : { of: 'du quartier', in: 'dans le quartier' };
}

function priceLegendText(
  state: DataState<NeighbourhoodPrices>,
  type: PropertyType,
  commune: boolean,
): PriceLegendText {
  const name = LEGEND_NAME[type];
  if (state.status === 'loading') {
    return { name, value: '…', explanation: 'Chargement des prix…' };
  }
  if (state.status === 'error') {
    return {
      name,
      value: 'Indisponible pour le moment',
      explanation: 'Les prix n’ont pas pu être lus.',
    };
  }
  const price = priceOf(state.data, type);
  if (price === null) {
    return {
      name,
      value: 'Données insuffisantes',
      explanation: `Moins de ${MIN_SALES} ventes ${THINGS[type]} ${areaWords(commune).in} sur la période.`,
    };
  }
  const { period } = state.data;
  const span = period === null ? '' : `, de ${period.from} à ${period.to}`;
  return {
    name,
    value: perSqm(price.medianPricePerSqm),
    explanation: `Prix médian de ${plural(price.sales, 'vente', 'ventes')} ${THINGS[type]} ${areaWords(commune).of}${span}.`,
  };
}

export function priceRows(
  state: DataState<NeighbourhoodPrices>,
  commune: boolean,
): DrawingRow[] {
  return (['house', 'apartment'] as const).map((type) => {
    const { name, value, explanation } = priceLegendText(state, type, commune);
    return {
      label: name,
      value,
      detail: explanation,
      detailLabelledByLabel: true,
    };
  });
}

export type LabelsView =
  | { kind: 'message'; text: string }
  | {
      kind: 'houses';
      title: string;
      sentence: string;
      energyLabels: Neighbourhood['energyLabels'];
    };

const LABEL_SENTENCE =
  'Une maison par étiquette énergie, plus haute quand il y en a plus.';

export function labelsView(
  state: DataState<Neighbourhood | null>,
  commune: boolean,
): LabelsView {
  if (state.status === 'loading') {
    return {
      kind: 'message',
      text: `Chargement des étiquettes ${commune ? 'de cette commune' : 'du quartier'}…`,
    };
  }
  if (state.status === 'error' || state.data === null) {
    return {
      kind: 'message',
      text: `Les étiquettes énergie ${commune ? 'de cette commune' : 'de ce quartier'} sont indisponibles pour le moment.`,
    };
  }
  const { energyLabels } = state.data;
  if (energyLabels.counts.every(({ count }) => count === 0)) {
    return {
      kind: 'message',
      text: neighbourhoodLabelsMessage(commune ? 'commune' : 'neighbourhood'),
    };
  }
  return {
    kind: 'houses',
    title: `${plural(energyLabels.diagnoses, 'diagnostic', 'diagnostics')} ${commune ? 'dans la commune' : 'dans le quartier'}`,
    sentence: LABEL_SENTENCE,
    energyLabels,
  };
}

const RENT_LABELS: Record<PropertyType, string> = {
  apartment: 'Loyer estimé, appartement',
  house: 'Loyer estimé, maison',
};

function rentRow(
  state: DataState<NeighbourhoodRents>,
  type: PropertyType,
): DrawingRow {
  const rent = state.status === 'ready' ? rentPerSqmOf(state.data, type) : null;
  const value =
    state.status === 'loading'
      ? '…'
      : state.status === 'error'
        ? 'Indisponible pour le moment'
        : rent === null
          ? NO_RENT_ESTIMATE
          : `${rent} € le m²`;
  return rent === null
    ? { label: RENT_LABELS[type], value }
    : { label: RENT_LABELS[type], value, detail: 'charges comprises' };
}

export function quartierColumns(
  state: NeighbourhoodBlockState,
  iris: DwellingIris,
): DrawingColumn[] {
  const columns: DrawingColumn[] = [
    {
      key: 'rents',
      title: 'Louer dans la commune',
      body: {
        rows: [
          rentRow(state.rents, 'apartment'),
          rentRow(state.rents, 'house'),
        ],
      },
    },
  ];
  const heatIsland =
    state.neighbourhood.status === 'ready'
      ? (state.neighbourhood.data?.heatIsland ?? null)
      : null;
  if (heatIsland !== null) {
    columns.push({
      key: 'summer',
      title: 'L’été en ville',
      body: {
        rows: [
          {
            label: 'Îlot de chaleur',
            value: `${heatIslandIntensity(heatIsland)} °C`,
            detail: HEAT_ISLAND_SHEET_LEVELS[heatIsland.level],
          },
        ],
      },
    });
  }
  const wholeCommune = iris.kind === 'wholeCommune';
  columns.push({
    key: 'farther',
    title: 'Aller plus loin',
    body: {
      text: (
        <Link
          href={
            wholeCommune
              ? `/communes/${iris.code.slice(0, 5)}`
              : `/quartiers/${iris.code}`
          }
          className={buttonStyle('primary')}
        >
          {wholeCommune
            ? 'Voir la fiche de la commune'
            : `Voir le quartier ${iris.name}`}
        </Link>
      ),
    },
  });
  return columns;
}
