import type { Commune, CommunePrices } from '@house-atlas/shared';
import Link from 'next/link';
import { Section } from '@/components/section';
import { formatWholeNumber } from '@/lib/count-format';
import type { DataState } from '@/lib/use-neighbourhood-data';
import { wholeCommuneOf } from '../_lib/commune-zones';

interface CommuneNeighbourhoodsProps {
  commune: Commune;
  prices: DataState<CommunePrices>;
}

const PENDING = {
  loading: 'Chargement',
  error: 'Indisponible pour le moment',
} as const;

function priceText(code: string, prices: DataState<CommunePrices>): string {
  if (prices.status !== 'ready') return PENDING[prices.status];
  const price =
    prices.data.neighbourhoods.find((zone) => zone.code === code)
      ?.medianPricePerSqm ?? null;
  return price === null
    ? 'Données insuffisantes'
    : `${formatWholeNumber(price)} €/m²`;
}

export function CommuneNeighbourhoods({
  commune,
  prices,
}: CommuneNeighbourhoodsProps) {
  if (wholeCommuneOf(commune) !== null) return null;
  return (
    <Section
      id="quartiers"
      title={`Quartiers de ${commune.name}`}
      lede="Prix médian au m² des appartements vendus dans chaque quartier."
    >
      <ul className="text-sm">
        {commune.neighbourhoods.map(({ code, name }) => (
          <li
            key={code}
            className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-border py-2 first:border-t-0 first:pt-0"
          >
            <Link
              href={`/quartiers/${encodeURIComponent(code)}`}
              className="text-accent underline"
            >
              {name}
            </Link>
            <span className="tabular-nums">{priceText(code, prices)}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
