import {
  MIN_SALES,
  type Dwelling,
  type NeighbourhoodPrices,
} from '@house-atlas/shared';
import {
  FirstTabScene,
  FIRST_TAB_FRAMES,
  firstTabScenePoints,
  type SceneBuilding,
  type SceneFraming,
} from '@/components/first-tab-scene';
import { ReadingPanel } from '@/components/reading-panel';
import { formatWholeNumber } from '@/lib/count-format';
import { priceOf } from '@/lib/neighbourhood-summary';
import type { DataState } from '@/lib/use-neighbourhood-data';
import { displayableDwellingCount } from '../_lib/collective-format';
import { overviewMarkers, overviewSource } from '../_lib/overview-markers';
import { overviewTitle, sheetAlerts } from '../_lib/sheet-summary';
import type { RisksState } from '../_lib/use-address-risks';
import type { NearbyServicesState } from '../_lib/use-nearby-services';

interface OverviewProps {
  dwelling: Dwelling;
  risks: RisksState;
  services: NearbyServicesState;
  prices: DataState<NeighbourhoodPrices>;
}

function sceneBuilding(dwelling: Dwelling): SceneBuilding {
  const { collective, buildingDetails } = dwelling;
  if (!collective) return { kind: 'house' };
  const count = displayableDwellingCount(dwelling, collective);
  const levels =
    buildingDetails?.levelCount ?? (count === null ? 4 : undefined);
  const dwellings =
    count ?? Math.max(4 * (levels ?? 4), collective.apartmentLabels.total);
  return { kind: 'building', dwellings, levels };
}

function priceNote({ dwelling: { iris, collective }, prices }: OverviewProps) {
  if (!iris || prices.status !== 'ready') return null;
  const price = priceOf(prices.data, collective ? 'apartment' : 'house');
  if (!price || price.sales < MIN_SALES || !prices.data.period) return null;
  const { from, to } = prices.data.period;
  const place = iris.kind === 'wholeCommune' ? 'la commune' : 'le quartier';
  const property = collective ? 'un appartement' : 'une maison';
  return `Dans ${place}, ${property} se vend ${formatWholeNumber(price.medianPricePerSqm)} € le m² (médiane de ${formatWholeNumber(price.sales)} ventes, DVF ${from}-${to}).`;
}

function scene(
  building: SceneBuilding,
  framing: SceneFraming,
  { services, risks }: OverviewProps,
) {
  const line =
    services.status === 'ready'
      ? services.services.stop?.lines[0]?.name
      : undefined;
  const exposure = risks.status === 'ready' ? risks.risks.clayExposure : null;
  const cracks = exposure === 'medium' || exposure === 'high';
  const { height, width } = FIRST_TAB_FRAMES[framing];
  const points = firstTabScenePoints(building, framing);
  const phone = framing === 'phone';
  const center = FIRST_TAB_FRAMES[framing].buildingX / width;
  points.roof = {
    x: center,
    y: Math.max(24, Math.min(points.roof.y, phone ? 64 : 260)),
  };
  points.room = {
    x: center,
    y: phone ? 164 : Math.max(points.roof.y + 48, points.room.y),
  };
  points.wall = { x: phone ? 0.15 : 0.28, y: phone ? 112 : 292 };
  points.stop.y -= phone ? 40 : 48;
  return {
    height,
    points,
    art: (
      <FirstTabScene
        building={building}
        framing={framing}
        line={line}
        cracks={cracks}
      />
    ),
  };
}

export function OverviewBlock(props: OverviewProps) {
  const { dwelling, services, risks } = props;
  const building = sceneBuilding(dwelling);
  const wide = scene(building, 'wide', props);
  const phone = scene(building, 'phone', props);
  const markers = overviewMarkers(dwelling, services, risks).map(
    ({ ids, ...marker }) => ({
      ...marker,
      source: overviewSource(dwelling, ids),
      wide: wide.points[marker.id],
      phone: phone.points[marker.id],
      centered: true,
    }),
  );
  return (
    <>
      <h2 className="sr-only">{overviewTitle(dwelling.collective)}</h2>
      <ReadingPanel
        drawing={{ wide, phone }}
        markers={markers}
        alerts={sheetAlerts(
          dwelling,
          risks.status === 'ready' ? risks.risks : null,
        )}
        openingId="room"
        note={priceNote(props)}
      />
    </>
  );
}
