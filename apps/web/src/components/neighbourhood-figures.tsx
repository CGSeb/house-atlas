import type {
  CommuneRents,
  NeighbourhoodPrices,
  PropertyType,
} from '@house-atlas/shared';
import { KeyFigure } from '@/components/key-figure';
import { formatWholeNumber } from '@/lib/count-format';
import { priceOf } from '@/lib/neighbourhood-summary';
import type { DataState } from '@/lib/use-neighbourhood-data';

const PRICE_LABELS: Record<PropertyType, string> = {
  house: 'Maisons, prix médian',
  apartment: 'Appartements, prix médian',
};

const tenth = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

interface FigureText {
  value: string;
  unit?: string;
  context: string;
}

const PENDING: Record<'loading' | 'error', FigureText> = {
  loading: { value: '…', context: 'Chargement' },
  error: { value: '–', context: 'Indisponible pour le moment' },
};

function priceText(prices: NeighbourhoodPrices, type: PropertyType) {
  const price = priceOf(prices, type);
  if (price === null) {
    return { value: '–', context: 'Données insuffisantes' };
  }
  return {
    value: formatWholeNumber(price.medianPricePerSqm),
    unit: '€/m²',
    context: `sur ${formatWholeNumber(price.sales)} ventes`,
  };
}

const RENT_LABELS: Record<PropertyType, string> = {
  house: 'Loyer maison',
  apartment: 'Loyer appartement',
};

const COMMUNE_RENT_LABELS: Record<PropertyType, string> = {
  house: 'Loyer maison (commune)',
  apartment: 'Loyer appartement (commune)',
};

function rentText(
  rents: CommuneRents,
  type: PropertyType,
  context: string,
): FigureText {
  const estimate = rents.propertyTypes.find(
    ({ propertyType }) => propertyType === type,
  )?.estimate;
  if (estimate === undefined || estimate === null) {
    return { value: '–', context: 'Aucune estimation' };
  }
  return {
    value: tenth.format(estimate.rentPerSqm),
    unit: '€/m²',
    context,
  };
}

function textOf<T>(
  state: DataState<T>,
  ready: (data: T) => FigureText,
): FigureText {
  return state.status === 'ready' ? ready(state.data) : PENDING[state.status];
}

function Figure({ label, text }: { label: string; text: FigureText }) {
  return (
    <KeyFigure
      label={label}
      value={text.value}
      unit={text.unit}
      context={text.context}
    />
  );
}

export function PriceFigures({
  prices,
}: {
  prices: DataState<NeighbourhoodPrices>;
}) {
  return (['house', 'apartment'] as const).map((type) => (
    <Figure
      key={type}
      label={PRICE_LABELS[type]}
      text={textOf(prices, (data) => priceText(data, type))}
    />
  ));
}

function rentContext(communeInLabel: boolean, aboutCommune: boolean): string {
  return communeInLabel || aboutCommune
    ? 'charges comprises'
    : 'charges comprises, commune';
}

export function RentFigure({
  rents,
  propertyType = 'apartment',
  communeInLabel = false,
  aboutCommune = false,
}: {
  rents: DataState<CommuneRents>;
  propertyType?: PropertyType;
  communeInLabel?: boolean;
  aboutCommune?: boolean;
}) {
  const labels = communeInLabel ? COMMUNE_RENT_LABELS : RENT_LABELS;
  const context = rentContext(communeInLabel, aboutCommune);
  return (
    <Figure
      label={labels[propertyType]}
      text={textOf(rents, (data) => rentText(data, propertyType, context))}
    />
  );
}

export function BuildingsFigure({ buildings }: { buildings: number }) {
  return (
    <Figure
      label="Bâtiments"
      text={{ value: formatWholeNumber(buildings), context: 'selon le RNB' }}
    />
  );
}
