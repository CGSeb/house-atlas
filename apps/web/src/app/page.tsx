import { Suspense } from 'react';
import { HomeScene } from '@/components/home-scene';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { TerritoryBand } from '@/components/territory-band';
import { HomeSearch } from './_components/home-search';
import { LegacyMapRedirect } from './_components/legacy-map-redirect';
import { TerritoryBlock } from './_components/territory-block';

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <LegacyMapRedirect />
      <SiteHeader deferMapPrefetch />
      <main className="flex-1">
        <HomeScene search={<HomeSearch />} />
        <Suspense fallback={<TerritoryBand territory="loading" />}>
          <TerritoryBlock />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
