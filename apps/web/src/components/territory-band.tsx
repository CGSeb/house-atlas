'use client';

import type { Territory } from '@house-atlas/shared';
import Link from 'next/link';
import { buttonStyle } from '@/components/button';
import { formatWholeNumber, plural } from '@/lib/count-format';
import { MAP_PATH } from '@/lib/map-url';
import { useDeferredMapPrefetch } from '@/lib/use-deferred-map-prefetch';

interface TerritoryBandProps {
  territory: Territory | null | 'loading';
}

function territoryCounts({
  neighbourhoods,
  buildings,
  diagnoses,
}: Territory): string {
  return `${plural(neighbourhoods, 'quartier', 'quartiers')}, ${plural(buildings, 'bâtiment', 'bâtiments')} et ${formatWholeNumber(diagnoses)} DPE`;
}

function TerritoryFigures({ territory }: TerritoryBandProps) {
  if (territory === 'loading') {
    return (
      <output className="block text-muted">
        Chargement des chiffres du territoire…
      </output>
    );
  }
  if (territory === null) {
    return (
      <p className="text-muted">
        Les chiffres du territoire pilote sont indisponibles pour le moment.
      </p>
    );
  }
  return <p className="text-muted">{territoryCounts(territory)}</p>;
}

export function TerritoryBand({ territory }: TerritoryBandProps) {
  const deferredMap = useDeferredMapPrefetch(true);

  return (
    <div className="border-t border-border bg-surface-raised">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-8 min-[720px]:flex-row min-[720px]:items-center min-[720px]:gap-8 min-[720px]:px-6">
        <div className="flex-1">
          <p className="mb-1 font-semibold text-foreground">
            Énergie, bâtiment, risques, services et prix du quartier, avec la
            source de chaque information.
          </p>
          <TerritoryFigures territory={territory} />
        </div>
        <Link
          href={MAP_PATH}
          {...deferredMap}
          className={`self-start no-underline min-[720px]:self-center ${buttonStyle('secondary')}`}
        >
          Ouvrir la carte
        </Link>
      </div>
    </div>
  );
}
