import { SearchHeader } from '../../_components/search-header';
import type { ReactNode } from 'react';
import { SheetPage } from '@/components/sheet-page';

export function SheetLoading({ banner }: { banner?: ReactNode }) {
  return (
    <>
      <SearchHeader />
      {banner}
      <SheetPage title="Fiche habitation">
        <output className="block text-muted">Chargement de la fiche…</output>
      </SheetPage>
    </>
  );
}
