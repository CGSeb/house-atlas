import { SheetPage } from '@/components/sheet-page';

export default function NeighbourhoodNotFound() {
  return (
    <SheetPage title="Quartier introuvable">
      <p>
        Ce quartier n’existe pas dans le territoire chargé. Choisissez-le depuis
        la carte pour ouvrir sa fiche.
      </p>
    </SheetPage>
  );
}
