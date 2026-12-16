import { notFound } from 'next/navigation';
import { SheetUnavailable } from '@/components/sheet-page';
import { fetchDwelling } from '../_lib/fetch-dwelling';
import { DwellingSheet } from './dwelling-sheet';

interface DwellingContentProps {
  params: Promise<{ addressId: string }>;
}

/** The sheet itself, read from the API at request time. */
export async function DwellingContent({ params }: DwellingContentProps) {
  const result = await fetchDwelling((await params).addressId);
  if (result.status === 'missing') notFound();
  if (result.status === 'unavailable') {
    return <SheetUnavailable subject="cette adresse" />;
  }
  return <DwellingSheet dwelling={result.dwelling} />;
}
