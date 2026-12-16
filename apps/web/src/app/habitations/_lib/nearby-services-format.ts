import type {
  AmenityKind,
  NearbyAmenity,
  NearbyStop,
  SchoolSector,
  TransitLine,
} from '@house-atlas/shared';

type ListedAmenity = Exclude<AmenityKind, 'trainStation'>;

interface AmenityWording {
  label: string;
  feminine: boolean;
  missing: string;
}

const AMENITIES: Record<ListedAmenity, AmenityWording> = {
  nursery: { label: 'Crèche', feminine: true, missing: 'Aucune crèche' },
  nurserySchool: {
    label: 'École maternelle',
    feminine: true,
    missing: 'Aucune école maternelle',
  },
  elementarySchool: {
    label: 'École élémentaire',
    feminine: true,
    missing: 'Aucune école élémentaire',
  },
  middleSchool: { label: 'Collège', feminine: false, missing: 'Aucun collège' },
  highSchool: { label: 'Lycée', feminine: false, missing: 'Aucun lycée' },
  generalPractitioner: {
    label: 'Médecin généraliste',
    feminine: false,
    missing: 'Aucun médecin généraliste',
  },
  pharmacy: { label: 'Pharmacie', feminine: true, missing: 'Aucune pharmacie' },
  emergency: {
    label: 'Service d’urgences',
    feminine: false,
    missing: 'Aucun service d’urgences',
  },
  bakery: {
    label: 'Boulangerie',
    feminine: true,
    missing: 'Aucune boulangerie',
  },
  grocery: {
    label: 'Commerce alimentaire',
    feminine: false,
    missing: 'Aucun commerce alimentaire',
  },
  postOffice: {
    label: 'Bureau de poste',
    feminine: false,
    missing: 'Aucun bureau de poste',
  },
};

export const AMENITY_GROUPS: readonly {
  title: string;
  kinds: readonly ListedAmenity[];
}[] = [
  {
    title: 'Éducation',
    kinds: [
      'nursery',
      'nurserySchool',
      'elementarySchool',
      'middleSchool',
      'highSchool',
    ],
  },
  { title: 'Santé', kinds: ['generalPractitioner', 'pharmacy', 'emergency'] },
  {
    title: 'Commerces et services',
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

export function amenityLine(
  kind: ListedAmenity,
  { nearest, withinOneKm }: NearbyAmenity,
): string {
  const wording = AMENITIES[kind];
  if (nearest === null) return `${wording.missing} ${OUT_OF_REACH}`;
  const distance = distanceLabel(nearest.distance);
  const count = withinOneKm > 0 ? `, ${withinOneKm} à moins de 1 km` : '';
  if (nearest.name !== null) {
    const sector =
      nearest.sector === null ? '' : ` (${SECTORS[nearest.sector]})`;
    return `${nearest.name}${sector}, à ${distance}${count}`;
  }
  const nearestWord = wording.feminine ? 'la plus proche' : 'le plus proche';
  return `${nearestWord} à ${distance}${count}`;
}

export function linesLabel(lines: readonly TransitLine[]): string {
  const groups: { mode: TransitLine['mode']; names: string[] }[] = [];
  for (const { mode, name } of lines) {
    const last = groups.at(-1);
    if (last?.mode === mode) last.names.push(name);
    else groups.push({ mode, names: [name] });
  }
  return groups
    .map(({ mode, names }) => `${MODES[mode]} ${names.join(', ')}`)
    .join(', ');
}

function placeLine(prefix: string, stop: NearbyStop, lines: TransitLine[]) {
  const place = `${prefix} ${stop.name}, à ${distanceLabel(stop.distance)}`;
  return lines.length === 0 ? place : `${place} : ${linesLabel(lines)}`;
}

export function stopLine(stop: NearbyStop | null): string {
  return stop === null
    ? `Aucun arrêt Tisséo ${OUT_OF_REACH}`
    : placeLine('Arrêt', stop, stop.lines);
}

export function stationLine(
  station: NearbyStop | null,
  stop: NearbyStop | null,
): string | null {
  if (station === null) {
    return `Aucune station de métro ou de tram ${OUT_OF_REACH}`;
  }
  if (station.id === stop?.id) return null;
  const rail = station.lines.filter(
    ({ mode }) => mode === 'metro' || mode === 'tram',
  );
  return placeLine('Station', station, rail);
}

export function trainStationLine({ nearest }: NearbyAmenity): string {
  return nearest === null
    ? `Aucune gare ${OUT_OF_REACH}`
    : `${nearest.name === null ? 'Gare' : `Gare ${nearest.name},`} à ${distanceLabel(nearest.distance)}`;
}

export function modesLabel(lines: readonly TransitLine[]): string | null {
  const modes = [...new Set(lines.map(({ mode }) => MODES[mode]))].join(', ');
  return modes === ''
    ? null
    : modes.charAt(0).toLocaleUpperCase('fr-FR') + modes.slice(1);
}

export function nearestStopLabel(stop: NearbyStop | null): string {
  return stop === null
    ? `Aucun arrêt Tisséo ${OUT_OF_REACH}`
    : distanceLabel(stop.distance);
}
