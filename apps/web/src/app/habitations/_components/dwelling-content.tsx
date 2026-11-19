import { notFound } from 'next/navigation';
import { fetchDwelling } from '../_lib/fetch-dwelling';
import { DwellingSheet } from './dwelling-sheet';
import { SheetPage } from './sheet-page';

interface DwellingContentProps {
  params: Promise<{ addressId: string }>;
}

/** The sheet itself, read from the API at request time. */
export async function DwellingContent({ params }: DwellingContentProps) {
  const result = await fetchDwelling((await params).addressId);
  if (result.status === 'missing') notFound();
  if (result.status === 'unavailable') {
    return (
      <SheetPage title="Fiche indisponible">
        <p role="alert">
          Les informations de cette adresse sont indisponibles pour le moment.
          Réessayez plus tard.
        </p>
      </SheetPage>
    );
  }
  return <DwellingSheet dwelling={result.dwelling} />;
}
