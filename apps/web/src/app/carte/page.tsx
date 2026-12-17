import { Suspense } from 'react';
import { ApiBanner } from '@/components/api-banner';
import { FranceMap } from '@/components/france-map';
import { SiteFooter } from '@/components/site-footer';

export default function MapPage() {
  return (
    <div className="flex h-dvh flex-col">
      <div className="relative flex min-h-0 flex-1 flex-col">
        <FranceMap
          banner={
            <Suspense fallback={null}>
              <ApiBanner />
            </Suspense>
          }
        />
      </div>
      <SiteFooter />
    </div>
  );
}
