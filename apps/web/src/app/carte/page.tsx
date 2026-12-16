import { Suspense } from 'react';
import { ApiBanner } from '@/components/api-banner';
import { FranceMap } from '@/components/france-map';

export default function MapPage() {
  return (
    <div className="flex h-dvh flex-col">
      <FranceMap
        banner={
          <Suspense fallback={null}>
            <ApiBanner />
          </Suspense>
        }
      />
    </div>
  );
}
