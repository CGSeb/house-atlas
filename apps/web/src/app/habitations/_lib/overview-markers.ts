import type {
  Dwelling,
  DwellingBuildingDetails,
  NearbyServices,
  NearbyStop,
} from '@house-atlas/shared';
import { MISSING } from '@/lib/missing-data';
import { roofMaterialsLabel, wallMaterialsLabel } from './building-format';
import { capitalized, roundedHeight } from './building-legends';
import { latestRetrieval, sourceLabel } from './format';
import {
  distanceLabel,
  modesLabel,
  nearestStopLabel,
} from './nearby-services-format';
import { overviewEnergy } from './overview-energy';
import { CLAY_EXPOSURES } from './risk-labels';
import { overviewTitle } from './sheet-summary';
import type { RisksState } from './use-address-risks';
import type { NearbyServicesState } from './use-nearby-services';

const pending = {
  loading: 'Chargement…',
  error: 'Indisponible pour le moment',
};
const sources: Record<string, string> = {
  bdnb: 'BDNB (CSTB)',
  dpe: 'DPE – ADEME',
  tisseo: 'Tisséo',
  bpe: 'BPE (Insee)',
  clay: 'Géorisques',
};

function levels(
  { usage, levelCount }: DwellingBuildingDetails,
  dwelling: Dwelling,
) {
  if (levelCount === null) return 'Nombre de niveaux non renseigné.';
  const subject =
    usage !== null &&
    !['individualHousing', 'collectiveHousing'].includes(usage)
      ? 'Le bâtiment'
      : overviewTitle(dwelling.collective);
  if (levelCount === 1) return `${subject} est de plain-pied.`;
  const floors = levelCount === 2 ? 'un étage' : `${levelCount - 1} étages`;
  return `${subject} a ${levelCount} niveaux : un rez-de-chaussée et ${floors}.`;
}

function walls(details: DwellingBuildingDetails, year: number | null) {
  const { wallMaterials, groupBuildingCount: group } = details;
  const material = capitalized(wallMaterialsLabel(wallMaterials));
  const value =
    wallMaterials.length === 0 && year !== null
      ? String(year)
      : [material, year].filter((x) => x !== null).join(', ');
  const height = roundedHeight(details);
  const sentence = [
    height !== null ? `Environ ${height} m de haut.` : '',
    group > 1
      ? `Le bâtiment fait partie d’un ensemble de ${group} bâtiments accolés.`
      : '',
  ]
    .filter(Boolean)
    .join(' ');
  return {
    value,
    sentence,
    ids:
      details.constructionYear === null && year !== null
        ? ['bdnb', 'dpe']
        : ['bdnb'],
  };
}

function structure(dwelling: Dwelling) {
  const { address, buildingDetails: details, constructionYear } = dwelling;
  if (!address.rnbId || !details) {
    const missing = {
      value: address.rnbId ? 'Aucune donnée de la BDNB' : MISSING.building,
      sentence: '',
      ids: ['bdnb'],
    };
    return { roof: missing, wall: missing };
  }
  return {
    roof: {
      value: capitalized(roofMaterialsLabel(details.roofMaterials)),
      sentence: levels(details, dwelling),
      ids: ['bdnb'],
    },
    wall: walls(details, details.constructionYear ?? constructionYear),
  };
}

function stopSentence({ name, lines }: NearbyStop) {
  const extra = lines.length - 3;
  const more = extra > 0 ? ` et ${extra} autre${extra === 1 ? '' : 's'}` : '';
  const names = lines
    .slice(0, 3)
    .map((line) => line.name)
    .join(', ');
  const service = names
    ? `, ligne${lines.length === 1 ? '' : 's'} ${names}${more}`
    : '';
  return `Arrêt ${name}${service}.`;
}

function amenitiesSentence({
  generalPractitioner,
  bakery,
}: NearbyServices['amenities']) {
  const nearby = [
    generalPractitioner.nearest &&
      `médecin à ${distanceLabel(generalPractitioner.nearest.distance)}`,
    bakery.nearest && `boulangerie à ${distanceLabel(bakery.nearest.distance)}`,
  ]
    .filter(Boolean)
    .join(', ');
  return nearby ? `${capitalized(nearby)}, à vol d’oiseau.` : '';
}

function street(state: NearbyServicesState) {
  if (state.status !== 'ready')
    return { value: pending[state.status], sentence: '' };
  const { stop, amenities } = state.services;
  const value = stop
    ? `${modesLabel(stop.lines) ?? 'Arrêt'} à ${nearestStopLabel(stop)}`
    : nearestStopLabel(stop);
  return {
    value,
    sentence: [stop && stopSentence(stop), amenitiesSentence(amenities)]
      .filter(Boolean)
      .join(' '),
  };
}

function soil(state: RisksState) {
  if (state.status !== 'ready')
    return { value: pending[state.status], sentence: '' };
  const exposure = state.risks.clayExposure;
  if (exposure === null)
    return { value: 'Argiles, aucune zone cartographiée', sentence: '' };
  return {
    value: `Argiles, exposition ${CLAY_EXPOSURES[exposure]}`,
    sentence:
      'Le sol gonfle quand il est humide et se rétracte quand il sèche. Il peut bouger et fissurer les bâtiments.',
  };
}

export function overviewMarkers(
  dwelling: Dwelling,
  services: NearbyServicesState,
  risks: RisksState,
) {
  const { roof, wall } = structure(dwelling);
  const building = { tab: 'Bâtiment', href: '#batiment' };
  return [
    { id: 'roof', name: 'Le toit', ...roof, link: building },
    { id: 'wall', name: 'Les murs', ...wall, link: building },
    {
      id: 'room',
      name: dwelling.collective ? 'Les logements' : 'Dedans',
      ...overviewEnergy(dwelling),
      link: { tab: 'Énergie', href: '#energie' },
    },
    {
      id: 'stop',
      name: 'La rue',
      ...street(services),
      ids: ['tisseo', 'bpe'],
      link: { tab: 'Services', href: '#services' },
    },
    {
      id: 'soil',
      name: 'Le sol',
      ...soil(risks),
      ids: ['clay'],
      link: { tab: 'Risques', href: '#risques' },
    },
  ] as const;
}

export function overviewSource(dwelling: Dwelling, ids: readonly string[]) {
  const names = ids.map((id) => sources[id]).join(', ');
  return sourceLabel(
    `${ids.length === 1 ? 'Source' : 'Sources'} : ${names}`,
    latestRetrieval(dwelling.retrievedOn, ids),
  );
}
