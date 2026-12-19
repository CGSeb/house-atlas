import {
  MIN_SALES,
  type NeighbourhoodPrices,
  type NeighbourhoodRents,
} from '@house-atlas/shared';
import { formatWholeNumber } from '@/lib/count-format';
import { priceOf } from '@/lib/neighbourhood-summary';
import type { DataState } from '@/lib/use-neighbourhood-data';

const PENDING = { loading: '…', error: 'Indisponible pour le moment' } as const;

const tenth = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export const perSqm = (price: number): string =>
  `${formatWholeNumber(price)} € le m²`;

function readyHousePrice(prices: NeighbourhoodPrices) {
  const house = priceOf(prices, 'house');
  const apartment = priceOf(prices, 'apartment');
  const houseText =
    house === null
      ? `Moins de ${MIN_SALES} ventes de maisons sur la période.`
      : `Prix médian de ${formatWholeNumber(house.sales)} ventes de maisons.`;
  const apartmentText =
    apartment === null
      ? 'Données insuffisantes pour les appartements.'
      : `Les appartements se vendent ${perSqm(apartment.medianPricePerSqm)}.`;
  return {
    headline:
      house === null
        ? 'Données insuffisantes'
        : perSqm(house.medianPricePerSqm),
    text: `${houseText} ${apartmentText}`,
  };
}

export function housePriceText(prices: DataState<NeighbourhoodPrices>): {
  headline: string;
  text: string | null;
} {
  return prices.status === 'ready'
    ? readyHousePrice(prices.data)
    : { headline: PENDING[prices.status], text: null };
}

const RENT = 'Loyer appartement (commune)';

export function apartmentRentFact(
  rents: DataState<NeighbourhoodRents>,
): readonly [string, string, string?] {
  if (rents.status !== 'ready') return [RENT, PENDING[rents.status]];
  const estimate = rents.data.propertyTypes.find(
    ({ propertyType }) => propertyType === 'apartment',
  )?.estimate;
  return estimate === undefined || estimate === null
    ? [RENT, 'Aucune estimation']
    : [
        RENT,
        `${tenth.format(estimate.rentPerSqm)} € le m²`,
        'charges comprises',
      ];
}

export function pricesSource(prices: DataState<NeighbourhoodPrices>): string {
  const period = prices.status === 'ready' ? prices.data.period : null;
  return period === null
    ? 'Source : DVF (DGFiP)'
    : `Source : DVF (DGFiP), ${period.from}-${period.to}`;
}
