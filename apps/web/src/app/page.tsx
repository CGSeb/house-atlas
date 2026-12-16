import { Suspense } from 'react';
import { HomeHero } from '@/components/home-hero';
import { PilotTerritory } from '@/components/pilot-territory';
import { SheetOverview } from '@/components/sheet-overview';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { HomeSearch } from './_components/home-search';
import { LegacyMapRedirect } from './_components/legacy-map-redirect';
import { TerritoryBlock } from './_components/territory-block';

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <LegacyMapRedirect />
      <SiteHeader />
      <main className="flex-1">
        <HomeHero search={<HomeSearch />} />
        <SheetOverview />
        <Suspense fallback={<PilotTerritory territory="loading" />}>
          <TerritoryBlock />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
