import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ApiBanner } from '@/components/api-banner';
import { DwellingContent } from '../_components/dwelling-content';
import { SheetLoading } from '../_components/sheet-loading';
import { fetchDwelling } from '../_lib/fetch-dwelling';

type DwellingPageProps = PageProps<'/habitations/[addressId]'>;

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
  const banner = (
    <Suspense fallback={null}>
      <ApiBanner />
    </Suspense>
  );
  return (
    <Suspense fallback={<SheetLoading banner={banner} />}>
      <DwellingContent params={params} banner={banner} />
    </Suspense>
  );
}
