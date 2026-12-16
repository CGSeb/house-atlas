import { notFound } from 'next/navigation';
import { SheetUnavailable } from '@/components/sheet-page';
import { ZoneBaseMap } from '../../_components/zone-base-map';
import { joinedPath } from '@/lib/zone-outline';
import { zonesOf } from '../_lib/commune-zones';
import { fetchCommuneSheet } from '../_lib/fetch-commune-sheet';
import { CommuneSheet } from './commune-sheet';

interface CommuneContentProps {
  params: Promise<{ code: string }>;
}

export async function CommuneContent({ params }: CommuneContentProps) {
  const result = await fetchCommuneSheet((await params).code);
  if (result.status === 'missing') notFound();
  if (result.status === 'unavailable') {
    return <SheetUnavailable subject="cette commune" />;
  }
  const zones = zonesOf(
    result.commune.code,
    result.territory?.outline?.zones ?? [],
  );
  return (
    <CommuneSheet
      commune={result.commune}
      prices={result.prices}
      rents={result.rents}
      territory={result.territory}
      baseMap={
        zones.length === 0 ? null : <ZoneBaseMap path={joinedPath(zones)} />
      }
    />
  );
}
