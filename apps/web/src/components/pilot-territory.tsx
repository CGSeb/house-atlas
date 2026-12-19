import type { Territory } from '@house-atlas/shared';
import Link from 'next/link';
import { type ReactNode, useId } from 'react';
import { buttonStyle } from '@/components/button';
import { formatWholeNumber, plural } from '@/lib/count-format';
import { MAP_PATH } from '@/lib/map-url';
import { joinedPath, zoneBounds } from '@/lib/zone-outline';

interface PilotTerritoryProps {
  territory: Territory | null | 'loading';
  baseMap?: ReactNode;
}

interface TerritoryPlanProps {
  outline: NonNullable<Territory['outline']>;
  baseMap: ReactNode;
}

function territoryCounts({
  neighbourhoods,
  buildings,
  diagnoses,
}: Territory): string {
  return `${plural(neighbourhoods, 'quartier', 'quartiers')}, ${plural(buildings, 'bâtiment', 'bâtiments')} et ${formatWholeNumber(diagnoses)} DPE`;
}

function TerritoryPlan({ outline, baseMap }: TerritoryPlanProps) {
  if (zoneBounds(joinedPath(outline.zones)) === null) return null;
  return (
    <div className="relative h-56 bg-surface-sunken min-[720px]:h-auto min-[720px]:min-h-72">
      {baseMap}
      <svg
        role="img"
        aria-label="Plan du territoire pilote"
        className="absolute inset-0 size-full"
      />
    </div>
  );
}

function TerritorySummary({ territory }: PilotTerritoryProps) {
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
  return (
    <p className="text-muted">
      {territoryCounts(territory)}. La carte colore chaque bâtiment selon son
      étiquette énergie.
    </p>
  );
}

export function PilotTerritory({ territory, baseMap }: PilotTerritoryProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="mx-auto mb-16 w-full max-w-5xl px-4 min-[720px]:px-6"
    >
      <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-surface-raised min-[720px]:grid-cols-[1.1fr_1fr]">
        <div className="p-5 min-[720px]:p-8">
          <h2 id={titleId} className="mb-2 text-2xl font-extrabold">
            Explorer le territoire pilote
          </h2>
          <TerritorySummary territory={territory} />
          <Link
            href={MAP_PATH}
            className={`mt-5 no-underline ${buttonStyle('primary')}`}
          >
            Ouvrir la carte
          </Link>
        </div>
        {territory !== 'loading' &&
        territory !== null &&
        territory.outline !== null ? (
          <TerritoryPlan outline={territory.outline} baseMap={baseMap} />
        ) : null}
      </div>
    </section>
  );
}
