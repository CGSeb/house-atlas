import type { DwellingInternet, NearbyServices } from '@house-atlas/shared';
import { DrawingColumns } from '@/components/drawing-columns';
import { ServiceStreets } from '@/components/service-streets';
import { SHEET_FRAME } from '@/lib/sheet-column';
import {
  cableOf,
  serviceColumns,
  serviceNotes,
  streetServices,
} from '../_lib/services-legends';
import type { BlockSource } from '../_lib/sheet-sources';
import type { NearbyServicesState } from '../_lib/use-nearby-services';
import { SheetBlock } from './sheet-block';

const LOADING = 'Chargement des services à proximité…';
const FAILED =
  'Les services proches de cette adresse sont indisponibles pour le moment.';

interface NearbyServicesBlockProps {
  internet: DwellingInternet | null;
  state: NearbyServicesState;
  source: BlockSource;
}

export function NearbyServicesBlock({
  internet,
  state,
  source,
}: NearbyServicesBlockProps) {
  const ready: NearbyServices | null =
    state.status === 'ready' ? state.services : null;
  return (
    <SheetBlock edgeToEdge title="Services" source={source}>
      {state.status === 'loading' ? (
        <p className={`${SHEET_FRAME} py-2 text-muted`}>{LOADING}</p>
      ) : null}
      {state.status === 'error' ? (
        <p role="alert" className={`${SHEET_FRAME} py-2`}>
          {FAILED}
        </p>
      ) : null}
      <ServiceStreets
        services={ready === null ? [] : streetServices(ready)}
        cable={cableOf(internet)}
        notes={ready === null ? {} : serviceNotes(ready)}
      />
      <DrawingColumns columns={serviceColumns(ready, internet)} />
    </SheetBlock>
  );
}
