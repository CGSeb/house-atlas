import type {
  AmenityKind,
  NearbyAmenity,
  NearbyStop,
  SchoolSector,
  TransitLine,
} from '@house-atlas/shared';
import type { CardTone } from '@/lib/card-tones';

type ListedAmenity = Exclude<AmenityKind, 'trainStation'>;

interface AmenityWording {
  label: string;
  missing: string;
}

const AMENITIES: Record<ListedAmenity, AmenityWording> = {
  nursery: { label: 'Crèche', missing: 'Aucune crèche' },
  nurserySchool: {
    label: 'École maternelle',
    missing: 'Aucune école maternelle',
  },
  elementarySchool: {
    label: 'École élémentaire',
    missing: 'Aucune école élémentaire',
  },
  middleSchool: { label: 'Collège', missing: 'Aucun collège' },
  highSchool: { label: 'Lycée', missing: 'Aucun lycée' },
  generalPractitioner: {
    label: 'Médecin généraliste',
    missing: 'Aucun médecin généraliste',
  },
  pharmacy: { label: 'Pharmacie', missing: 'Aucune pharmacie' },
  emergency: {
    label: 'Service d’urgences',
    missing: 'Aucun service d’urgences',
  },
  bakery: {
    label: 'Boulangerie',
    missing: 'Aucune boulangerie',
  },
  grocery: {
    label: 'Commerce alimentaire',
    missing: 'Aucun commerce alimentaire',
  },
  postOffice: {
    label: 'Bureau de poste',
    missing: 'Aucun bureau de poste',
  },
};

export const AMENITY_GROUPS: readonly {
  title: string;
  tone: CardTone;
  kinds: readonly ListedAmenity[];
}[] = [
  {
    title: 'Éducation',
    tone: 'education',
    kinds: [
      'nursery',
      'nurserySchool',
      'elementarySchool',
      'middleSchool',
      'highSchool',
    ],
  },
  {
    title: 'Santé',
    tone: 'health',
    kinds: ['generalPractitioner', 'pharmacy', 'emergency'],
  },
  {
    title: 'Commerces et services',
    tone: 'shops',
    kinds: ['bakery', 'grocery', 'postOffice'],
  },
];

const SECTORS: Record<SchoolSector, string> = {
  public: 'public',
  privateUnderContract: 'privé sous contrat',
  privateOutsideContract: 'privé hors contrat',
};

const MODES: Record<TransitLine['mode'], string> = {
  metro: 'métro',
  tram: 'tram',
  cableCar: 'téléphérique',
  bus: 'bus',
};

const OUT_OF_REACH = 'à moins de 5 km';

const kilometers = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const wholeMeters = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0,
});

export function distanceLabel(meters: number): string {
  return meters < 1000
    ? `${wholeMeters.format(Math.round(meters / 10) * 10)} m`
    : `${kilometers.format(meters / 1000)} km`;
}

export function amenityLabel(kind: ListedAmenity): string {
  return AMENITIES[kind].label;
}

export function isFar(meters: number): boolean {
  return meters > 1000;
}

export function amenityMissing(kind: ListedAmenity): string {
  return `${AMENITIES[kind].missing} ${OUT_OF_REACH}`;
}

function placeName(nearest: NearbyAmenity['nearest']): string | null {
  if (nearest?.name === undefined || nearest.name === null) return null;
  const sector = nearest.sector === null ? '' : ` (${SECTORS[nearest.sector]})`;
  return `${nearest.name}${sector}`;
}

export function amenityDetail({
  nearest,
  withinOneKm,
}: NearbyAmenity): string | undefined {
  const parts = [
    placeName(nearest),
    withinOneKm > 0 ? `${withinOneKm} à moins de 1 km` : null,
  ].filter((part) => part !== null);
  return parts.length === 0 ? undefined : parts.join(' · ');
}

export const MISSING_TRANSIT = {
  stop: `Aucun arrêt Tisséo ${OUT_OF_REACH}`,
  station: `Aucune station de métro ou de tram ${OUT_OF_REACH}`,
  trainStation: `Aucune gare ${OUT_OF_REACH}`,
} as const;

export function railLines(station: NearbyStop): TransitLine[] {
  return station.lines.filter(
    ({ mode }) => mode === 'metro' || mode === 'tram',
  );
}

export function modesLabel(lines: readonly TransitLine[]): string | null {
  const modes = [...new Set(lines.map(({ mode }) => MODES[mode]))].join(', ');
  return modes === ''
    ? null
    : modes.charAt(0).toLocaleUpperCase('fr-FR') + modes.slice(1);
}

export function nearestStopLabel(stop: NearbyStop | null): string {
  return stop === null ? MISSING_TRANSIT.stop : distanceLabel(stop.distance);
}
