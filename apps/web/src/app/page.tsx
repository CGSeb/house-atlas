import { Suspense } from 'react';
import { ApiStatus } from '@/components/api-status';
import { FranceMap } from '@/components/france-map';

export default function Home() {
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 border-b border-black/10 px-4 py-3 dark:border-white/15">
        <h1 className="text-lg font-semibold tracking-tight">House Atlas</h1>
        <Suspense
          fallback={
            <span className="text-sm text-zinc-500">API : vérification…</span>
          }
        >
          <ApiStatus />
        </Suspense>
      </header>
      <main className="relative min-h-0 flex-1">
        <FranceMap />
      </main>
    </div>
  );
}
