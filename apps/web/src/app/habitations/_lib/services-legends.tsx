import type {
  DwellingInternet,
  InternetAccess,
  NearbyAmenity,
  NearbyServices,
} from '@house-atlas/shared';
import type { ReactNode } from 'react';
import type { DrawingColumn } from '@/components/drawing-columns';
import type { DrawingRow } from '@/components/drawing-rows';
import { TransitLines } from '@/components/transit-lines';
import type { Cable, Category, Notes, Service } from '@/lib/service-streets';
import {
  INTERNET_DATE,
  INTERNET_NOTE,
  INTERNET_UNKNOWN,
  downloadLabel,
  fibreOf,
  operatorsLabel,
  otherAccesses,
  partialLabel,
  technologyLabel,
} from './internet-format';
import {
  MISSING_TRANSIT,
  amenityMissing,
  amenityShort,
  countSentence,
  distanceLabel,
  railLines,
  sectorSentence,
  type ListedAmenity,
} from './nearby-services-format';

type Nearest = NonNullable<NearbyAmenity['nearest']>;
type SchoolDrawing = 'school' | 'health' | 'shop';

const CATEGORY_OF: Record<ListedAmenity, Category> = {
  nursery: 'education',
  nurserySchool: 'education',
  elementarySchool: 'education',
  middleSchool: 'education',
  highSchool: 'education',
  generalPractitioner: 'health',
  pharmacy: 'health',
  emergency: 'health',
  bakery: 'shops',
  grocery: 'shops',
  postOffice: 'shops',
};

const DRAWING_OF: Record<Category, SchoolDrawing> = {
  transport: 'school',
  education: 'school',
  health: 'health',
  shops: 'shop',
};

const ORDER: readonly ListedAmenity[] = [
  'nursery',
  'nurserySchool',
  'elementarySchool',
  'middleSchool',
  'highSchool',
  'generalPractitioner',
  'pharmacy',
  'emergency',
  'bakery',
  'grocery',
  'postOffice',
];

const CATEGORIES = ['education', 'health', 'shops'] as const;

function maybeLines(lines: readonly (string | null)[]): ReactNode {
  const known = lines.filter((line): line is string => line !== null);
  if (known.length === 0) return undefined;
  return known.map((line) => (
    <p key={line} className="block">
      {line}
    </p>
  ));
}

function amenityService(
  kind: ListedAmenity,
  nearest: Nearest,
  withinOneKm: number,
): Service {
  const category = CATEGORY_OF[kind];
  const count = countSentence(kind, withinOneKm);
  const explanation =
    category === 'education'
      ? maybeLines([sectorSentence(nearest.sector), count])
      : maybeLines([count]);
  return {
    id: kind,
    category,
    kind: DRAWING_OF[category],
    name: amenityShort(kind),
    longName:
      category === 'education'
        ? (nearest.name ?? amenityShort(kind))
        : amenityShort(kind),
    metres: nearest.distance,
    value: distanceLabel(nearest.distance),
    explanation,
  };
}

export function streetServices({
  amenities,
  stop,
  station,
}: NearbyServices): Service[] {
  const streets: Service[] = [];
  if (stop !== null) {
    streets.push({
      id: stop.id,
      category: 'transport',
      kind: 'stop',
      lines: stop.lines.map(({ name }) => name),
      name: 'Arrêt',
      longName: `Arrêt ${stop.name}`,
      metres: stop.distance,
      value: distanceLabel(stop.distance),
      explanation: <TransitLines lines={stop.lines} />,
    });
  }
  if (station !== null && station.id !== stop?.id) {
    streets.push({
      id: station.id,
      category: 'transport',
      kind: 'station',
      lines: railLines(station).map(({ name }) => name),
      name: 'Station',
      longName: `Station ${station.name}`,
      metres: station.distance,
      value: distanceLabel(station.distance),
      explanation: <TransitLines lines={railLines(station)} />,
    });
  }
  const rail = amenities.trainStation.nearest;
  if (rail !== null) {
    streets.push({
      id: 'trainStation',
      category: 'transport',
      kind: 'rail',
      name: 'Gare',
      longName: rail.name === null ? 'Gare' : `Gare ${rail.name}`,
      metres: rail.distance,
      value: distanceLabel(rail.distance),
      explanation: maybeLines(['La gare SNCF la plus proche.']),
    });
  }
  for (const kind of ORDER) {
    const { nearest, withinOneKm } = amenities[kind];
    if (nearest !== null)
      streets.push(amenityService(kind, nearest, withinOneKm));
  }
  return streets;
}

export function serviceNotes({
  amenities,
  stop,
  station,
}: NearbyServices): Notes {
  const transport: string[] = [];
  if (stop === null) transport.push(MISSING_TRANSIT.stop);
  if (station === null) transport.push(MISSING_TRANSIT.station);
  if (amenities.trainStation.nearest === null)
    transport.push(MISSING_TRANSIT.trainStation);
  const notes: Notes = { transport };
  for (const category of CATEGORIES) {
    notes[category] = ORDER.filter(
      (kind) =>
        CATEGORY_OF[kind] === category && amenities[kind].nearest === null,
    ).map(amenityMissing);
  }
  return notes;
}

export function cableOf(internet: DwellingInternet | null): Cable {
  if (internet === null)
    return {
      id: 'internet',
      name: 'Internet',
      value: 'Non renseigné',
      explanation: maybeLines([INTERNET_UNKNOWN]),
      dashed: true,
    };
  const fibre = fibreOf(internet);
  if (fibre === null)
    return {
      id: 'internet',
      name: 'Internet',
      value: 'Fibre non disponible',
      explanation: maybeLines([INTERNET_DATE]),
      dashed: true,
    };
  const partial = partialLabel(fibre, internet);
  return {
    id: 'internet',
    name: 'Internet',
    value: partial === null ? 'Fibre disponible' : 'Fibre disponible en partie',
    explanation: maybeLines([
      partial,
      downloadLabel(fibre.download),
      operatorsLabel(fibre),
    ]),
    dashed: false,
  };
}

function accessRow(
  access: InternetAccess,
  internet: DwellingInternet,
): DrawingRow {
  return {
    label: technologyLabel(access.technology),
    value: downloadLabel(access.download),
    detail: maybeLines([
      partialLabel(access, internet),
      operatorsLabel(access),
    ]),
  };
}

export function serviceColumns(
  ready: NearbyServices | null,
  internet: DwellingInternet | null,
): DrawingColumn[] {
  const columns: DrawingColumn[] = [];
  if (ready !== null) {
    columns.push(
      {
        key: 'distances',
        title: 'Les distances',
        body: {
          text: 'Elles sont à vol d’oiseau : le trajet réel est plus long.',
        },
      },
      {
        key: 'ecole',
        title: 'L’école',
        body: {
          text: 'L’école la plus proche n’est pas forcément celle du secteur de l’adresse : la commune fixe la carte scolaire.',
        },
      },
    );
  }
  if (internet !== null) {
    columns.push({
      key: 'connexion',
      title: 'La connexion',
      body: { text: INTERNET_NOTE },
    });
    const others = otherAccesses(internet);
    if (others.length > 0) {
      columns.push({
        key: 'autres',
        title: 'Les autres accès à internet',
        body: { rows: others.map((access) => accessRow(access, internet)) },
      });
    }
  }
  return columns;
}
