import { SheetPage } from '../_components/sheet-page';

export default function AddressNotFound() {
  return (
    <SheetPage title="Adresse introuvable">
      <p>
        Cette adresse n’existe pas dans le territoire chargé. Cherchez-la depuis
        la carte pour ouvrir sa fiche.
      </p>
    </SheetPage>
  );
}
