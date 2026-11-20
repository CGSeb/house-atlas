'use client';

import type { NearbyServices } from '@house-atlas/shared';
import type { ReactNode } from 'react';
import {
  AMENITY_GROUPS,
  amenityLabel,
  amenityLine,
  stationLine,
  stopLine,
  trainStationLine,
} from '../_lib/nearby-services-format';
import { useNearbyServices } from '../_lib/use-nearby-services';
import { SheetBlock } from './sheet-block';

interface ServiceLine {
  label: string;
  text: string;
}

function ServiceGroup({
  title,
  lines,
  children,
}: {
  title: string;
  lines: ServiceLine[];
  children?: ReactNode;
}) {
  return (
    <div className="mt-3">
      <h3 className="font-medium">{title}</h3>
      <ul className="mt-1 space-y-1">
        {lines.map(({ label, text }) => (
          <li key={label}>
            <span className="text-muted">{label}</span> : {text}
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}

function transitLines({
  amenities,
  stop,
  station,
}: NearbyServices): ServiceLine[] {
  const stationText = stationLine(station, stop);
  return [
    { label: 'Arrêt', text: stopLine(stop) },
    ...(stationText === null
      ? []
      : [{ label: 'Station de métro ou de tram', text: stationText }]),
    { label: 'Gare', text: trainStationLine(amenities.trainStation) },
  ];
}

function NearbyServicesList({ services }: { services: NearbyServices }) {
  const [education, ...others] = AMENITY_GROUPS.map(({ title, kinds }) => ({
    title,
    lines: kinds.map((kind) => ({
      label: amenityLabel(kind),
      text: amenityLine(kind, services.amenities[kind]),
    })),
  }));
  return (
    <>
      <p className="text-muted">
        Distances à vol d’oiseau, le trajet réel est plus long.
      </p>
      {education === undefined ? null : (
        <ServiceGroup title={education.title} lines={education.lines}>
          <p className="mt-1 text-muted">
            L’école la plus proche n’est pas forcément celle du secteur de
            l’adresse : la commune fixe la carte scolaire.
          </p>
        </ServiceGroup>
      )}
      {others.map(({ title, lines }) => (
        <ServiceGroup key={title} title={title} lines={lines} />
      ))}
      <ServiceGroup title="Transports" lines={transitLines(services)} />
    </>
  );
}

export function NearbyServicesBlock({
  addressId,
  source,
}: {
  addressId: string;
  source: string;
}) {
  const state = useNearbyServices(addressId);
  return (
    <SheetBlock
      id="services"
      title="Services à proximité"
      source={source}
      sourceTitle="Sources"
    >
      {state.status === 'loading' ? (
        <output className="block text-muted">
          Chargement des services à proximité…
        </output>
      ) : null}
      {state.status === 'error' ? (
        <p role="alert">
          Les services proches de cette adresse sont indisponibles pour le
          moment.
        </p>
      ) : null}
      {state.status === 'ready' ? (
        <NearbyServicesList services={state.services} />
      ) : null}
    </SheetBlock>
  );
}
