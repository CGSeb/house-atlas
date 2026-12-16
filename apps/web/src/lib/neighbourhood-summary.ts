import {
  type Neighbourhood,
  type NeighbourhoodPrices,
  NeighbourhoodPricesSchema,
  type PropertyType,
  type PropertyTypePrices,
} from '@house-atlas/shared';
import { fetchData } from '@/lib/use-neighbourhood-data';
import { fetchNeighbourhood } from '@/lib/use-neighbourhood-selection';

export interface NeighbourhoodSummary {
  neighbourhood: Neighbourhood;
  prices: NeighbourhoodPrices;
}

type Price = NonNullable<PropertyTypePrices['price']>;

export async function fetchNeighbourhoodSummary(
  code: string,
  signal: AbortSignal,
): Promise<NeighbourhoodSummary> {
  const [neighbourhood, prices] = await Promise.all([
    fetchNeighbourhood(code, signal),
    fetchData(code, 'prices', NeighbourhoodPricesSchema, signal),
  ]);
  if (neighbourhood === null) {
    throw new Error(`Neighbourhood ${code} is not in the loaded territory`);
  }
  return { neighbourhood, prices };
}

export const communeOf = ({
  communeName,
  communeCode,
}: Pick<Neighbourhood, 'communeName' | 'communeCode'>): string =>
  communeName ?? `Commune ${communeCode}`;

export function priceOf(
  prices: NeighbourhoodPrices,
  propertyType: PropertyType,
): Price | null {
  return (
    prices.propertyTypes.find((type) => type.propertyType === propertyType)
      ?.price ?? null
  );
}
