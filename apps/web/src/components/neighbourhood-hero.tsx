import type {
  Neighbourhood,
  NeighbourhoodPrices,
  NeighbourhoodRents,
  Territory,
} from '@house-atlas/shared';
import { Map as MapIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Breadcrumb } from '@/components/breadcrumb';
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
import { zoneMapPosition } from '@/lib/zone-outline';
import type { DataState } from '@/lib/use-neighbourhood-data';

export interface NeighbourhoodHeroProps {
  neighbourhood: Neighbourhood;
  prices: DataState<NeighbourhoodPrices>;
  rents: DataState<NeighbourhoodRents>;
  territory: Territory | null;
  baseMap?: ReactNode;
}

function subtitleOf(neighbourhood: Neighbourhood): string {
  const commune = communeOf(neighbourhood);
  return neighbourhood.kind === 'wholeCommune'
    ? `${commune} n’est pas découpée en quartiers : la fiche porte sur toute la commune.`
    : `Quartier de ${commune} · IRIS ${neighbourhood.code}`;
}

function mapHref(
  code: string,
  outline: Territory['outline'],
): `/carte?quartier=${string}` {
  const zone = outline?.zones.find((candidate) => candidate.code === code);
  const position = zone === undefined ? null : zoneMapPosition(zone.path);
  const search = `/carte?quartier=${encodeURIComponent(code)}` as const;
  return position === null ? search : `${search}#${position}`;
}

function NeighbourhoodCrumbs({
  neighbourhood,
}: {
  neighbourhood: Neighbourhood;
}) {
  return (
    <Breadcrumb
      items={[
        {
          key: 'commune',
          content: (
            <Link
              href={`/communes/${encodeURIComponent(neighbourhood.communeCode)}`}
              className="text-foreground underline"
            >
              {communeOf(neighbourhood)}
            </Link>
          ),
        },
        { key: 'neighbourhood', content: neighbourhood.name, current: true },
      ]}
    />
  );
}

export function NeighbourhoodHero({
  neighbourhood,
  prices,
  rents,
  territory,
  baseMap,
}: NeighbourhoodHeroProps) {
  const note = sparselyInhabitedNote(neighbourhood.kind);
  const outline = territory?.outline ?? null;
  return (
    <div className="grid grid-cols-1 gap-6 min-[960px]:grid-cols-[minmax(0,1fr)_24rem] min-[960px]:items-start">
      <header className="space-y-4">
        <NeighbourhoodCrumbs neighbourhood={neighbourhood} />
        <div>
          <h1 className="text-2xl font-extrabold min-[720px]:text-page-title">
            {neighbourhood.name}
          </h1>
          <p className="mt-1 text-muted">{subtitleOf(neighbourhood)}</p>
          {note === null ? null : <p className="mt-1">{note}</p>}
        </div>
        <div className="grid grid-cols-2 gap-2 min-[720px]:grid-cols-4">
          <PriceFigures prices={prices} />
          <RentFigure rents={rents} propertyType="house" communeInLabel />
          <BuildingsFigure buildings={neighbourhood.buildings} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={mapHref(neighbourhood.code, outline)}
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
          baseMap={baseMap}
        />
      )}
    </div>
  );
}
