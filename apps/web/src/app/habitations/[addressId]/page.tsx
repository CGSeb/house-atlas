import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DwellingContent } from '../_components/dwelling-content';
import { SheetLoading } from '../_components/sheet-page';
import { fetchDwelling } from '../_lib/fetch-dwelling';

/** Declared here rather than through the generated `PageProps`, so lint does not depend on `next typegen` having run. */
interface DwellingPageProps {
  params: Promise<{ addressId: string }>;
}

/** A sheet names an address: it must never be indexed. */
const NOT_INDEXED: Metadata['robots'] = { index: false, follow: false };

export async function generateMetadata({
  params,
}: DwellingPageProps): Promise<Metadata> {
  const result = await fetchDwelling((await params).addressId);
  const title =
    result.status === 'found'
      ? `${result.dwelling.address.label} · House Atlas`
      : 'Fiche habitation · House Atlas';
  return { title, robots: NOT_INDEXED };
}

export default function DwellingPage({ params }: DwellingPageProps) {
  return (
    <Suspense fallback={<SheetLoading />}>
      <DwellingContent params={params} />
    </Suspense>
  );
}
