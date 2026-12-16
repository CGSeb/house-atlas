import type { Commune } from '@house-atlas/shared';
import Link from 'next/link';
import { buttonStyle } from '@/components/button';
import { CopyLinkButton } from '@/components/copy-link-button';
import {
  BuildingsFigure,
  PriceFigures,
  RentFigure,
} from '@/components/neighbourhood-figures';
import { wholeCommuneOf } from '../_lib/commune-zones';
import { CommuneOutline } from './commune-outline';
import type { CommuneSheetProps } from './commune-sheet-props';

const countLabel = (count: number): string =>
  count === 1 ? '1 quartier' : `${count} quartiers`;

function Subtitle({ commune }: { commune: Commune }) {
  if (wholeCommuneOf(commune) !== null) {
    return (
      <p className="mt-1 text-muted">
        {`${commune.name} n’est pas découpée en quartiers : sa fiche de quartier porte sur toute la commune.`}
      </p>
    );
  }
  return (
    <p className="mt-1 text-muted">
      {`Commune · code Insee ${commune.code} · ${countLabel(commune.neighbourhoods.length)}`}
    </p>
  );
}

function NeighbourhoodSheetLink({ commune }: { commune: Commune }) {
  const zone = wholeCommuneOf(commune);
  if (zone === null) return null;
  return (
    <Link
      href={`/quartiers/${encodeURIComponent(zone.code)}`}
      className={buttonStyle('secondary')}
    >
      Voir la fiche du quartier
    </Link>
  );
}

export function CommuneHero({
  commune,
  prices,
  rents,
  territory,
  baseMap,
}: CommuneSheetProps) {
  const outline = territory?.outline ?? null;
  return (
    <div className="grid grid-cols-1 gap-6 min-[960px]:grid-cols-[minmax(0,1fr)_24rem] min-[960px]:items-start">
      <header className="space-y-4">
        <div>
          <h1 className="text-2xl font-semibold min-[720px]:text-page-title">
            {commune.name}
          </h1>
          <Subtitle commune={commune} />
        </div>
        <div className="grid grid-cols-2 gap-2 min-[720px]:grid-cols-4">
          <PriceFigures prices={prices} />
          <RentFigure rents={rents} propertyType="house" aboutCommune />
          <BuildingsFigure buildings={commune.buildings} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <NeighbourhoodSheetLink commune={commune} />
          <CopyLinkButton />
        </div>
      </header>
      {outline === null ? null : (
        <CommuneOutline
          outline={outline}
          code={commune.code}
          name={commune.name}
          baseMap={baseMap}
        />
      )}
    </div>
  );
}
