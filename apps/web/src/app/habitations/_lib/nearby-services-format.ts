import type {
  AmenityKind,
  NearbyStop,
  SchoolSector,
  TransitLine,
} from '@house-atlas/shared';

export type ListedAmenity = Exclude<AmenityKind, 'trainStation'>;

interface AmenityWords {
  short: string;
  singular: string;
  plural: string;
  missing: string;
}

const AMENITIES: Record<ListedAmenity, AmenityWords> = {
  nursery: {
    short: 'Crèche',
    singular: 'crèche',
    plural: 'crèches',
    missing: 'Aucune crèche',
  },
  nurserySchool: {
    short: 'Maternelle',
    singular: 'école maternelle',
    plural: 'écoles maternelles',
    missing: 'Aucune école maternelle',
  },
  elementarySchool: {
    short: 'Élémentaire',
    singular: 'école élémentaire',
    plural: 'écoles élémentaires',
    missing: 'Aucune école élémentaire',
  },
  middleSchool: {
    short: 'Collège',
    singular: 'collège',
    plural: 'collèges',
    missing: 'Aucun collège',
  },
  highSchool: {
    short: 'Lycée',
    singular: 'lycée',
    plural: 'lycées',
    missing: 'Aucun lycée',
  },
  generalPractitioner: {
    short: 'Médecin',
    singular: 'médecin généraliste',
    plural: 'médecins généralistes',
    missing: 'Aucun médecin généraliste',
  },
  pharmacy: {
    short: 'Pharmacie',
    singular: 'pharmacie',
    plural: 'pharmacies',
    missing: 'Aucune pharmacie',
  },
  emergency: {
    short: 'Urgences',
    singular: 'service d’urgences',
    plural: 'services d’urgences',
    missing: 'Aucun service d’urgences',
  },
  bakery: {
    short: 'Boulangerie',
    singular: 'boulangerie',
    plural: 'boulangeries',
    missing: 'Aucune boulangerie',
  },
  grocery: {
    short: 'Alimentation',
    singular: 'commerce alimentaire',
    plural: 'commerces alimentaires',
    missing: 'Aucun commerce alimentaire',
  },
  postOffice: {
    short: 'Poste',
    singular: 'bureau de poste',
    plural: 'bureaux de poste',
    missing: 'Aucun bureau de poste',
  },
};

const SECTORS: Record<SchoolSector, string> = {
  public: 'Public.',
  privateUnderContract: 'Privé sous contrat.',
  privateOutsideContract: 'Privé hors contrat.',
};

const MODES: Record<TransitLine['mode'], string> = {
  metro: 'métro',
  tram: 'tram',
  cableCar: 'téléphérique',
  bus: 'bus',
};

const OUT_OF_REACH = 'à moins de 5 km';
const UNDER_ONE_KM = 'à moins de 1 km.';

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

export function amenityShort(kind: ListedAmenity): string {
  return AMENITIES[kind].short;
}

export function amenityMissing(kind: ListedAmenity): string {
  return `${AMENITIES[kind].missing} ${OUT_OF_REACH}`;
}

export function countSentence(kind: ListedAmenity, count: number): string {
  if (count === 0) return `${AMENITIES[kind].missing} ${UNDER_ONE_KM}`;
  if (count === 1) return `1 ${AMENITIES[kind].singular} ${UNDER_ONE_KM}`;
  return `${count} ${AMENITIES[kind].plural} ${UNDER_ONE_KM}`;
}

export function sectorSentence(sector: SchoolSector | null): string | null {
  return sector === null ? null : SECTORS[sector];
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
