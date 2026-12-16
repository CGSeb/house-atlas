import { SheetPage } from '@/components/sheet-page';

export default function CommuneNotFound() {
  return (
    <SheetPage title="Commune introuvable">
      <p>
        Cette commune n’est pas dans le territoire chargé. Ouvrez-la depuis la
        fiche d’un de ses quartiers.
      </p>
    </SheetPage>
  );
}
