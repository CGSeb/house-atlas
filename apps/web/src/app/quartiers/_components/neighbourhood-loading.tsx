import { SheetPage } from '@/components/sheet-page';

export function NeighbourhoodLoading() {
  return (
    <SheetPage title="Fiche quartier">
      <output className="block text-muted">Chargement de la fiche…</output>
    </SheetPage>
  );
}
