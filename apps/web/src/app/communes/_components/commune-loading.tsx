import { SheetPage } from '@/components/sheet-page';

export function CommuneLoading() {
  return (
    <SheetPage title="Fiche commune">
      <output className="block text-muted">Chargement de la fiche…</output>
    </SheetPage>
  );
}
