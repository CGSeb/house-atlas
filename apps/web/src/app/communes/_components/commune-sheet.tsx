'use client';

import { NeighbourhoodEnergy } from '@/components/neighbourhood-energy';
import { HousingProfile } from '@/components/housing-profile';
import { LivingStandard } from '@/components/living-standard';
import { NeighbourhoodPrices } from '@/components/neighbourhood-prices';
import { NeighbourhoodRents } from '@/components/neighbourhood-rents';
import { CommuneHero } from './commune-hero';
import { CommuneNeighbourhoods } from './commune-neighbourhoods';
import type { CommuneSheetProps } from './commune-sheet-props';

export function CommuneSheet(props: CommuneSheetProps) {
  const { commune, prices, rents } = props;
  const split = commune.neighbourhoods.some(
    ({ kind }) => kind !== 'wholeCommune',
  );
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 min-[720px]:px-6">
      <CommuneHero {...props} />
      <NeighbourhoodPrices state={prices} scale="commune" />
      <div className="grid grid-cols-1 gap-6 min-[960px]:grid-cols-2 min-[960px]:items-start">
        <NeighbourhoodRents communeName={commune.name} state={rents} />
        <NeighbourhoodEnergy neighbourhood={commune} scale="commune" />
      </div>
      <HousingProfile
        housing={commune.housing}
        subject={split ? 'commune-split' : 'commune'}
      />
      <LivingStandard livingStandard={commune.livingStandard} />
      <CommuneNeighbourhoods commune={commune} prices={prices} />
    </main>
  );
}
