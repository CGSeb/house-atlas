import type { Territory } from '@house-atlas/shared';
import Link from 'next/link';
import { useId } from 'react';
import { buttonStyle } from '@/components/button';
import { MAP_PATH } from '@/lib/map-url';

interface PilotTerritoryProps {
  territory: Territory | null | 'loading';
}

const formatCount = (count: number): string => count.toLocaleString('fr-FR');

const counted = (count: number, one: string, many: string): string =>
  `${formatCount(count)} ${count > 1 ? many : one}`;

function territoryCounts({
  neighbourhoods,
  buildings,
  diagnoses,
}: Territory): string {
  return `${counted(neighbourhoods, 'quartier', 'quartiers')}, ${counted(buildings, 'bâtiment', 'bâtiments')} et ${formatCount(diagnoses)} DPE`;
}

function Outline({ outline }: { outline: NonNullable<Territory['outline']> }) {
  return (
    <div className="grid min-h-56 place-items-center bg-surface-sunken p-6">
      <svg
        role="img"
        aria-label="Contour des quartiers du territoire pilote"
        viewBox={outline.viewBox}
        className="h-auto max-h-72 w-4/5"
      >
        {outline.zones.map((zone) => (
          <path
            key={zone.code}
            d={zone.path}
            className="fill-surface-raised stroke-accent"
            strokeWidth={1.5}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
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

export function PilotTerritory({ territory }: PilotTerritoryProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="mx-auto mb-16 w-full max-w-5xl px-4 min-[720px]:px-6"
    >
      <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-surface-raised min-[720px]:grid-cols-[1.1fr_1fr]">
        <div className="p-5 min-[720px]:p-8">
          <h2 id={titleId} className="mb-2 text-2xl font-semibold">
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
          <Outline outline={territory.outline} />
        ) : null}
      </div>
    </section>
  );
}
