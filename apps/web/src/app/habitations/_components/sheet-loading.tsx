import { SheetPage } from '@/components/sheet-page';

export function SheetLoading() {
  return (
    <SheetPage title="Fiche habitation">
      <output className="block text-muted">Chargement de la fiche…</output>
    </SheetPage>
  );
}
