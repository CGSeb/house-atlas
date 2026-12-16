import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ApiBanner } from '@/components/api-banner';
import { CommuneContent } from '../_components/commune-content';
import { CommuneLoading } from '../_components/commune-loading';
import { fetchCommuneSheet } from '../_lib/fetch-commune-sheet';

type CommunePageProps = PageProps<'/communes/[code]'>;

const NOT_INDEXED: Metadata['robots'] = { index: false, follow: false };

export async function generateMetadata({
  params,
}: CommunePageProps): Promise<Metadata> {
  const result = await fetchCommuneSheet((await params).code);
  const title =
    result.status === 'found'
      ? `${result.commune.name} · House Atlas`
      : 'Fiche commune · House Atlas';
  return { title, robots: NOT_INDEXED };
}

export default function CommunePage({ params }: CommunePageProps) {
  return (
    <>
      <Suspense fallback={null}>
        <ApiBanner />
      </Suspense>
      <Suspense fallback={<CommuneLoading />}>
        <CommuneContent params={params} />
      </Suspense>
    </>
  );
}
