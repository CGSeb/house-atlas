import type {
  NeighbourhoodRents as Rents,
  PropertyType,
  PropertyTypeRent,
  RentEstimate,
} from '@house-atlas/shared';
import { dayLabel } from '@/lib/day-label';
import type { DataState } from '@/lib/use-neighbourhood-data';

const TYPE_NAMES: Record<PropertyType, string> = {
  apartment: 'Appartement',
  house: 'Maison',
};

const RELIABILITY_NOTES: Record<RentEstimate['reliability'], string | null> = {
  reliable: null,
  fewListings: 'Estimation peu fiable : peu d’annonces dans cette commune.',
  poorFit:
    'Estimation peu fiable : le modèle explique mal les loyers observés.',
};

const NEARBY_COMMUNES_NOTE =
  'Estimé avec des communes voisines comparables, faute d’annonces suffisantes dans la commune.';

const SOURCE =
  'Source : Estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin (carte des loyers 2025, ministère du Logement)';

const tenth = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const formatRent = (value: number): string => tenth.format(value);

function EstimateNotes({ estimate }: { estimate: RentEstimate }) {
  const reliability = RELIABILITY_NOTES[estimate.reliability];
  return (
    <>
      {estimate.scale === 'nearbyCommunes' ? (
        <p className="text-xs text-muted">{NEARBY_COMMUNES_NOTE}</p>
      ) : null}
      {reliability === null ? null : (
        <p className="text-xs font-medium">{reliability}</p>
      )}
    </>
  );
}

function TypeRent({ rent }: { rent: PropertyTypeRent }) {
  const name = TYPE_NAMES[rent.propertyType];
  const { estimate } = rent;
  if (estimate === null) {
    return (
      <li className="mt-2 text-muted">
        <p>{name} : aucune estimation</p>
      </li>
    );
  }
  return (
    <li className="mt-2">
      <p>
        {name} :{' '}
        <span className="font-semibold">
          {formatRent(estimate.rentPerSqm)} €/m²
        </span>{' '}
        charges comprises (entre {formatRent(estimate.lowerPerSqm)} et{' '}
        {formatRent(estimate.upperPerSqm)} €/m²)
      </p>
      <EstimateNotes estimate={estimate} />
    </li>
  );
}

function sourceLine({ retrievedOn }: Rents): string {
  return retrievedOn === null
    ? SOURCE
    : `${SOURCE}, données récupérées le ${dayLabel(retrievedOn)}`;
}

function RentsBody({ state }: { state: DataState<Rents> }) {
  switch (state.status) {
    case 'loading':
      return (
        <output className="mt-1 block text-muted">
          Chargement des loyers…
        </output>
      );
    case 'error':
      return (
        <output className="mt-1 block">
          Les loyers de cette commune sont indisponibles pour le moment.
        </output>
      );
    case 'ready': {
      const { propertyTypes } = state.data;
      return (
        <>
          {propertyTypes.every(({ estimate }) => estimate === null) ? (
            <p className="mt-2">
              Aucune estimation de loyer pour cette commune.
            </p>
          ) : (
            <ul>
              {propertyTypes.map((rent) => (
                <TypeRent key={rent.propertyType} rent={rent} />
              ))}
            </ul>
          )}
          <p className="mt-2 text-xs text-muted">{sourceLine(state.data)}</p>
        </>
      );
    }
  }
}

export function NeighbourhoodRents({
  communeName,
  state,
}: {
  communeName: string;
  state: DataState<Rents>;
}) {
  return (
    <section aria-labelledby="neighbourhood-rents" className="mt-3">
      <h3 id="neighbourhood-rents" className="font-medium">
        Loyers de la commune : {communeName}
      </h3>
      <p className="text-xs text-muted">
        Loyer d’annonce estimé pour un logement non meublé mis en location au 3e
        trimestre 2025 : ce n’est pas le loyer moyen des locataires en place.
        Dans 95 % des cas, le loyer réel du logement type est dans la fourchette
        indiquée.
      </p>
      <RentsBody state={state} />
    </section>
  );
}
