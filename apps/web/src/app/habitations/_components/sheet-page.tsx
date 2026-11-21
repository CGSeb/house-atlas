import type { ReactNode } from 'react';

interface SheetPageProps {
  title: string;
  children: ReactNode;
}

export function SheetPage({ title, children }: SheetPageProps) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-4 py-6">
      <h1 className="text-xl font-semibold">{title}</h1>
      {children}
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
