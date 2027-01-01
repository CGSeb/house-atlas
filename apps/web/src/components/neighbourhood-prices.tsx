import type {
  NeighbourhoodPrices as Prices,
  PropertyType,
  PropertyTypePrices,
} from '@house-atlas/shared';
import { PriceChart } from '@/components/price-chart';
import { Section } from '@/components/section';
import { formatWholeNumber } from '@/lib/count-format';
import { type AreaScale, THIS_AREA } from '@/lib/area-scale';
import type { DataState } from '@/lib/use-neighbourhood-data';

type PricesState = DataState<Prices>;

const TYPE_NAMES: Record<PropertyType, string> = {
  house: 'Maisons',
  apartment: 'Appartements',
};

const formatPrice = (value: number): string =>
  `${formatWholeNumber(value)} €/m²`;

function YearTable({ prices }: { prices: PropertyTypePrices }) {
  const name = TYPE_NAMES[prices.propertyType].toLowerCase();
  return (
    <table className="mt-1 w-full border-collapse text-left">
      <caption className="sr-only">Prix des {name} par année</caption>
      <thead className="text-xs text-muted">
        <tr>
          <th scope="col" className="py-0.5 font-normal">
            Année
          </th>
          <th scope="col" className="py-0.5 text-right font-normal">
            Prix médian au m²
          </th>
          <th scope="col" className="py-0.5 text-right font-normal">
            Ventes
          </th>
        </tr>
      </thead>
      <tbody>
        {prices.years.map(({ year, price }) => (
          <tr key={year} className="border-t border-border">
            <th scope="row" className="py-0.5 font-normal tabular-nums">
              {year}
            </th>
            {price === null ? (
              <td colSpan={2} className="py-0.5 text-right text-muted">
                Données insuffisantes
              </td>
            ) : (
              <>
                <td className="py-0.5 text-right tabular-nums">
                  {formatPrice(price.medianPricePerSqm)}
                </td>
                <td className="py-0.5 text-right tabular-nums">
                  {formatWholeNumber(price.sales)}
                </td>
              </>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TypePrices({ prices }: { prices: PropertyTypePrices }) {
  return (
    <div className="mt-3">
      <h3 className="font-semibold">{TYPE_NAMES[prices.propertyType]}</h3>
      {prices.price === null ? (
        <p className="text-muted">
          Données insuffisantes : moins de 5 ventes sur la période.
        </p>
      ) : (
        <>
          <p>
            <span className="font-semibold">
              {formatPrice(prices.price.medianPricePerSqm)}
            </span>
            , sur {formatWholeNumber(prices.price.sales)} ventes
          </p>
          <YearTable prices={prices} />
        </>
      )}
    </div>
  );
}

function sourceLine({ period }: Prices): string {
  const source = 'Source : DVF (Demandes de valeurs foncières), DGFiP';
  return period === null
    ? `${source}.`
    : `${source}, ventes de ${period.from} à ${period.to}.`;
}

function PricesBody({
  state,
  scale,
}: {
  state: PricesState;
  scale: AreaScale;
}) {
  switch (state.status) {
    case 'loading':
      return <output className="block text-muted">Chargement des prix…</output>;
    case 'error':
      return (
        <output className="block">
          Les prix de {THIS_AREA[scale]} sont indisponibles pour le moment.
        </output>
      );
    case 'ready':
      return (
        <>
          <PriceChart prices={state.data} />
          <details className="mt-3">
            <summary className="cursor-pointer font-semibold text-foreground">
              Voir le détail par année
            </summary>
            {state.data.propertyTypes.map((prices) => (
              <TypePrices key={prices.propertyType} prices={prices} />
            ))}
          </details>
          <p className="mt-3 text-xs text-muted">{sourceLine(state.data)}</p>
        </>
      );
  }
}

export function NeighbourhoodPrices({
  state,
  scale = 'neighbourhood',
}: {
  state: PricesState;
  scale?: AreaScale;
}) {
  return (
    <Section
      id="prix"
      title="Prix de vente"
      lede="Prix médian : la moitié des ventes s’est faite au-dessus, l’autre en dessous."
    >
      <div className="text-sm">
        <PricesBody state={state} scale={scale} />
      </div>
    </Section>
  );
}
