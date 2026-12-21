'use client';

import type { Neighbourhood, Territory } from '@house-atlas/shared';
import Link from 'next/link';
import { buttonStyle } from '@/components/button';
import { NeighbourhoodEnergy } from '@/components/neighbourhood-energy';
import { NeighbourhoodHeatIsland } from '@/components/neighbourhood-heat-island';
import {
  NeighbourhoodHero,
  type NeighbourhoodHeroProps,
} from '@/components/neighbourhood-hero';
import { NeighbourhoodPrices } from '@/components/neighbourhood-prices';
import { NeighbourhoodRents } from '@/components/neighbourhood-rents';
import { Section } from '@/components/section';
import { HousingProfile } from '@/components/housing-profile';
import { LivingStandard } from '@/components/living-standard';
import { communeOf } from '@/lib/neighbourhood-summary';

type Zone = NonNullable<Territory['outline']>['zones'][number];

const byName = new Intl.Collator('fr', { sensitivity: 'base' });

function othersOf(neighbourhood: Neighbourhood, zones: Zone[]): Zone[] {
  return zones
    .filter(
      ({ code }) =>
        code !== neighbourhood.code &&
        code.startsWith(neighbourhood.communeCode),
    )
    .toSorted((first, second) => byName.compare(first.name, second.name));
}

function OtherNeighbourhoods({
  neighbourhood,
  territory,
}: Pick<NeighbourhoodHeroProps, 'neighbourhood' | 'territory'>) {
  const commune = communeOf(neighbourhood);
  if (neighbourhood.kind === 'wholeCommune') return null;
  const zones = territory?.outline?.zones ?? null;
  const others = zones === null ? null : othersOf(neighbourhood, zones);
  if (others !== null && others.length === 0) return null;
  return (
    <Section id="autres-quartiers" title={`Autres quartiers de ${commune}`}>
      {others === null ? (
        <p className="text-sm">
          Les autres quartiers de {commune} sont indisponibles pour le moment.
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {others.map(({ code, name }) => (
            <li key={code}>
              <Link
                href={`/quartiers/${encodeURIComponent(code)}`}
                className={buttonStyle('secondary')}
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

export function NeighbourhoodSheet(props: NeighbourhoodHeroProps) {
  const { neighbourhood, prices, rents } = props;
  const wholeCommune = neighbourhood.kind === 'wholeCommune';
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 min-[720px]:px-6">
      <NeighbourhoodHero {...props} />
      <NeighbourhoodPrices state={prices} />
      <div className="grid grid-cols-1 gap-6 min-[960px]:grid-cols-2 min-[960px]:items-start">
        <NeighbourhoodRents
          communeName={communeOf(neighbourhood)}
          state={rents}
        />
        <NeighbourhoodEnergy
          neighbourhood={neighbourhood}
          scale={wholeCommune ? 'commune' : 'neighbourhood'}
        />
      </div>
      <HousingProfile
        housing={neighbourhood.housing}
        subject={wholeCommune ? 'commune' : 'neighbourhood'}
      />
      <LivingStandard
        livingStandard={neighbourhood.livingStandard}
        commune={wholeCommune ? undefined : neighbourhood}
      />
      <NeighbourhoodHeatIsland neighbourhood={neighbourhood} />
      <OtherNeighbourhoods
        neighbourhood={neighbourhood}
        territory={props.territory}
      />
    </main>
  );
}
