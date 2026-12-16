import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ApiBanner } from '@/components/api-banner';
import { NeighbourhoodContent } from '../_components/neighbourhood-content';
import { NeighbourhoodLoading } from '../_components/neighbourhood-loading';
import { fetchNeighbourhoodSheet } from '../_lib/fetch-neighbourhood-sheet';

type NeighbourhoodPageProps = PageProps<'/quartiers/[code]'>;

const NOT_INDEXED: Metadata['robots'] = { index: false, follow: false };

export async function generateMetadata({
  params,
}: NeighbourhoodPageProps): Promise<Metadata> {
  const result = await fetchNeighbourhoodSheet((await params).code);
  const title =
    result.status === 'found'
      ? `${result.neighbourhood.name} · House Atlas`
      : 'Fiche quartier · House Atlas';
  return { title, robots: NOT_INDEXED };
}

export default function NeighbourhoodPage({ params }: NeighbourhoodPageProps) {
  return (
    <>
      <Suspense fallback={null}>
        <ApiBanner />
      </Suspense>
      <Suspense fallback={<NeighbourhoodLoading />}>
        <NeighbourhoodContent params={params} />
      </Suspense>
    </>
  );
}
