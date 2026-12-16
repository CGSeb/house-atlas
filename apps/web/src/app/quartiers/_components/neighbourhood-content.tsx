import { notFound } from 'next/navigation';
import { NeighbourhoodSheet } from '@/components/neighbourhood-sheet';
import { SheetUnavailable } from '@/components/sheet-page';
import { fetchNeighbourhoodSheet } from '../_lib/fetch-neighbourhood-sheet';
import { NeighbourhoodBaseMap } from './neighbourhood-base-map';

interface NeighbourhoodContentProps {
  params: Promise<{ code: string }>;
}

export async function NeighbourhoodContent({
  params,
}: NeighbourhoodContentProps) {
  const result = await fetchNeighbourhoodSheet((await params).code);
  if (result.status === 'missing') notFound();
  if (result.status === 'unavailable') {
    return <SheetUnavailable subject="ce quartier" />;
  }
  const zone = result.territory?.outline?.zones.find(
    ({ code }) => code === result.neighbourhood.code,
  );
  return (
    <NeighbourhoodSheet
      neighbourhood={result.neighbourhood}
      prices={result.prices}
      rents={result.rents}
      territory={result.territory}
      baseMap={
        zone === undefined ? null : <NeighbourhoodBaseMap path={zone.path} />
      }
    />
  );
}
