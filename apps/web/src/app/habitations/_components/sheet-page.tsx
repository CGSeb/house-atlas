import Link from 'next/link';
import type { ReactNode } from 'react';

interface SheetPageProps {
  title: string;
  children: ReactNode;
}

/** Frame of a sheet page: the way back to the map, its title and its blocks. */
export function SheetPage({ title, children }: SheetPageProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
        <p className="text-lg font-semibold tracking-tight">House Atlas</p>
        <Link href="/" className="text-sm text-accent underline">
          Retour à la carte
        </Link>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-4 py-6">
        <h1 className="text-xl font-semibold">{title}</h1>
        {children}
      </main>
    </div>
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
