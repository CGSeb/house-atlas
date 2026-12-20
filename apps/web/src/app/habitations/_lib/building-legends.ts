import type {
  DwellingBuildingDetails,
  DwellingPermit,
} from '@house-atlas/shared';
import { formatWholeNumber } from '@/lib/count-format';
import {
  dwellingsLabel,
  levelsLabel,
  roofMaterialsLabel,
  wallMaterialsLabel,
} from './building-format';
import {
  noPermitMessage,
  permitDateLabel,
  permitKindLabel,
  PERMITS,
} from './permit-format';
import { socialDwellingsLabel } from './social-housing-format';

export interface FacadeData {
  details: DwellingBuildingDetails;
  kind: 'house' | 'building';
  permits: DwellingPermit[];
  parcelCount: number;
}

const UNKNOWN = 'Cette source ne donne pas cette information.';

export function capitalized(label: string) {
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function materialText(materials: string[], part: string) {
  if (materials.length === 0) return UNKNOWN;
  const what = materials.length === 1 ? 'Le matériau' : 'Les matériaux';
  const extra = materials.includes('other')
    ? ' Les fichiers fonciers ne précisent pas lequel.'
    : '';
  return `${what} ${part}, selon les fichiers fonciers.${extra}`;
}

function levelText(count: number | null, limit: number) {
  if (count === null) return UNKNOWN;
  if (count === 1) return 'De plain-pied.';
  const floors = count === 2 ? 'un étage' : `${count - 1} étages`;
  const extra = count > limit ? ` Le dessin en montre ${limit}.` : '';
  return `Un rez-de-chaussée et ${floors}.${extra}`;
}

export function roundedHeight({ height, levelCount }: DwellingBuildingDetails) {
  if (
    height === null ||
    Math.round(height) < 1 ||
    (levelCount !== null && height < 1.5 * levelCount)
  ) {
    return null;
  }
  return Math.round(height);
}
function heightLegend(details: DwellingBuildingDetails) {
  const height = roundedHeight(details);
  if (height === null) return { value: 'Non renseignée', explanation: UNKNOWN };
  return {
    value: `Environ ${height} m`,
    explanation: 'La hauteur du bâtiment de l’adresse, arrondie au mètre.',
  };
}

function dwellingText({
  dwellingCount: total,
  socialHousing,
}: DwellingBuildingDetails) {
  const base =
    total === null
      ? 'Cette source ne donne pas le nombre total de logements.'
      : 'Le nombre de logements recensés par les fichiers fonciers.';
  if (!socialHousing) return total === null ? UNKNOWN : base;
  const social = socialDwellingsLabel(socialHousing.dwellingCount);
  return total !== null && socialHousing.dwellingCount <= total
    ? `${base} Dont ${social}.`
    : `${base} ${social} recensés.`;
}

function permitText(latest: DwellingPermit, single: boolean) {
  if (latest.authorizedOn === null) return 'La liste est plus bas.';
  const summary = `${permitKindLabel(latest.kind)}, ${permitDateLabel(latest).toLowerCase()}.`;
  return single
    ? `${summary} Le détail est plus bas.`
    : `La plus récente : ${summary.toLowerCase()} La liste est plus bas.`;
}

function permitLegend({ permits, parcelCount }: FacadeData) {
  const latest = permits[0];
  if (!latest) {
    const message = noPermitMessage(parcelCount);
    return {
      value:
        parcelCount === 0 ? 'Parcelle inconnue' : 'Aucune repérée depuis 2013',
      explanation: message.slice(0, message.indexOf('.') + 1),
    };
  }
  return {
    value: `${formatWholeNumber(permits.length)} depuis 2013`,
    explanation: permitText(latest, permits.length === 1),
  };
}

export function buildingLegends(data: FacadeData) {
  const { details, kind } = data;
  const { roofMaterials, wallMaterials, levelCount, dwellingCount } = details;
  return [
    {
      id: 'roof',
      name: 'Toit',
      value: capitalized(roofMaterialsLabel(roofMaterials)),
      explanation: materialText(roofMaterials, 'du toit'),
    },
    {
      id: 'wall',
      name: 'Murs',
      value: capitalized(wallMaterialsLabel(wallMaterials)),
      explanation: materialText(wallMaterials, 'des murs'),
    },
    {
      id: 'level',
      name: 'Niveaux',
      value: levelsLabel(levelCount),
      explanation: levelText(levelCount, kind === 'house' ? 3 : 10),
    },
    { id: 'ruler', name: 'Hauteur', ...heightLegend(details) },
    {
      id: 'dwelling',
      name: 'Logements',
      value: dwellingsLabel(dwellingCount),
      explanation: dwellingText(details),
    },
    { id: 'sign', name: PERMITS.title, ...permitLegend(data) },
  ] as const;
}
