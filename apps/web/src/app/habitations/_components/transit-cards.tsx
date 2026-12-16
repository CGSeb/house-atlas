import type { NearbyServices } from '@house-atlas/shared';
import { BusFront, TrainFront, TrainFrontTunnel } from 'lucide-react';
import { CardGroup } from '@/components/card-group';
import { TransitLines } from '@/components/transit-lines';
import { MISSING_TRANSIT, railLines } from '../_lib/nearby-services-format';
import { PlaceCard } from './place-card';

function StationCard({ station }: Pick<NearbyServices, 'station'>) {
  return (
    <PlaceCard
      icon={TrainFrontTunnel}
      tone="transport"
      label="Station de métro ou de tram"
      distance={station?.distance ?? null}
      missing={MISSING_TRANSIT.station}
      detail={station?.name}
    >
      {station === null ? null : <TransitLines lines={railLines(station)} />}
    </PlaceCard>
  );
}

export function TransitCards({ services }: { services: NearbyServices }) {
  const { stop, station, amenities } = services;
  const { nearest } = amenities.trainStation;
  return (
    <CardGroup title="Transports" tone="transport">
      <PlaceCard
        icon={BusFront}
        tone="transport"
        label="Arrêt"
        distance={stop?.distance ?? null}
        missing={MISSING_TRANSIT.stop}
        detail={stop?.name}
      >
        {stop === null ? null : <TransitLines lines={stop.lines} />}
      </PlaceCard>
      {station !== null && station.id === stop?.id ? null : (
        <StationCard station={station} />
      )}
      <PlaceCard
        icon={TrainFront}
        tone="transport"
        label="Gare"
        distance={nearest?.distance ?? null}
        missing={MISSING_TRANSIT.trainStation}
        detail={nearest?.name ?? undefined}
      />
    </CardGroup>
  );
}
