import type {
  Neighbourhood,
  NeighbourhoodPrices,
  NeighbourhoodRents,
  Territory,
} from '@house-atlas/shared';
import { Map as MapIcon } from 'lucide-react';
import Link from 'next/link';
import { buttonStyle } from '@/components/button';
import { CopyLinkButton } from '@/components/copy-link-button';
import {
  BuildingsFigure,
  PriceFigures,
  RentFigure,
} from '@/components/neighbourhood-figures';
import { NeighbourhoodOutline } from '@/components/neighbourhood-outline';
import { sparselyInhabitedNote } from '@/lib/iris-kinds';
import { communeOf } from '@/lib/neighbourhood-summary';
import type { DataState } from '@/lib/use-neighbourhood-data';

export interface NeighbourhoodHeroProps {
  neighbourhood: Neighbourhood;
  prices: DataState<NeighbourhoodPrices>;
  rents: DataState<NeighbourhoodRents>;
  territory: Territory | null;
}

function subtitleOf(neighbourhood: Neighbourhood): string {
  const commune = communeOf(neighbourhood);
  return neighbourhood.kind === 'wholeCommune'
    ? `${commune} n’est pas découpée en quartiers : la fiche porte sur toute la commune.`
    : `Quartier de ${commune} · IRIS ${neighbourhood.code}`;
}

function Breadcrumb({ neighbourhood }: { neighbourhood: Neighbourhood }) {
  return (
    <nav aria-label="Fil d’Ariane" className="text-sm text-muted">
      <ol className="flex flex-wrap gap-x-1.5">
        <li>{communeOf(neighbourhood)}</li>
        <li aria-current="page">
          <span aria-hidden className="mr-1.5">
            ›
          </span>
          {neighbourhood.name}
        </li>
      </ol>
    </nav>
  );
}

export function NeighbourhoodHero({
  neighbourhood,
  prices,
  rents,
  territory,
}: NeighbourhoodHeroProps) {
  const note = sparselyInhabitedNote(neighbourhood.kind);
  const outline = territory?.outline ?? null;
  return (
    <div className="grid grid-cols-1 gap-6 min-[960px]:grid-cols-[minmax(0,1fr)_24rem] min-[960px]:items-start">
      <header className="space-y-4">
        <Breadcrumb neighbourhood={neighbourhood} />
        <div>
          <h1 className="text-2xl font-semibold min-[720px]:text-page-title">
            {neighbourhood.name}
          </h1>
          <p className="mt-1 text-muted">{subtitleOf(neighbourhood)}</p>
          {note === null ? null : <p className="mt-1">{note}</p>}
        </div>
        <div className="grid grid-cols-2 gap-2 min-[720px]:grid-cols-4">
          <PriceFigures prices={prices} />
          <RentFigure rents={rents} propertyType="house" />
          <BuildingsFigure buildings={neighbourhood.buildings} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/carte?quartier=${encodeURIComponent(neighbourhood.code)}`}
            className={buttonStyle('primary')}
          >
            <MapIcon aria-hidden className="size-4" />
            Voir sur la carte
          </Link>
          <CopyLinkButton />
        </div>
      </header>
      {outline === null ? null : (
        <NeighbourhoodOutline
          outline={outline}
          code={neighbourhood.code}
          name={neighbourhood.name}
        />
      )}
    </div>
  );
}
