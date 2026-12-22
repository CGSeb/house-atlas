'use client';

import { NeighbourhoodEnergy } from '@/components/neighbourhood-energy';
import { NeighbourhoodHeatIsland } from '@/components/neighbourhood-heat-island';
import {
  NeighbourhoodHero,
  type NeighbourhoodHeroProps,
} from '@/components/neighbourhood-hero';
import { NeighbourhoodPrices } from '@/components/neighbourhood-prices';
import { NeighbourhoodRents } from '@/components/neighbourhood-rents';
import { HousingProfile } from '@/components/housing-profile';
import { LivingStandard } from '@/components/living-standard';
import { communeOf } from '@/lib/neighbourhood-summary';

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
    </main>
  );
}
