import type { ReactNode } from 'react';

interface SheetPageProps {
  title: string;
  children: ReactNode;
}

export function SheetPage({ title, children }: SheetPageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 min-[720px]:px-6">
      <div className="max-w-2xl space-y-4 rounded-xl border border-border bg-surface-raised p-4.5 min-[720px]:p-6">
        <h1 className="text-2xl font-semibold min-[720px]:text-page-title">
          {title}
        </h1>
        {children}
      </div>
    </main>
  );
}

/** What a sheet shows while its data is on the way. */
export function SheetLoading() {
  return (
    <SheetPage title="Fiche habitation">
      <output className="block text-muted">Chargement de la fiche…</output>
    </SheetPage>
  );
}
