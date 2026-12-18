import type { DwellingPermit } from '@house-atlas/shared';
import { formatWholeNumber } from '@/lib/count-format';
import { dayLabel } from '@/lib/day-label';

type Kind = DwellingPermit['kind'];
type Nature = NonNullable<DwellingPermit['nature']>;
type Progress = NonNullable<DwellingPermit['progress']>;

const SCOPE =
  'Les extensions de maison sans nouveau logement, les piscines et les ravalements ne sont en principe pas recensés ici. Une autorisation que la source ne relie pas à une parcelle précise n’apparaît pas.';

export const PERMITS = {
  title: 'Autorisations d’urbanisme',
  visibleCount: 5,
  notes: [
    'Une autorisation porte sur la parcelle, pas forcément sur ce bâtiment. L’avancement vient des déclarations du demandeur : un projet autorisé a pu être construit ou abandonné.',
    `${SCOPE} Le dossier d’une autorisation se consulte en mairie.`,
  ],
  unknownParcel:
    'Parcelle inconnue : les autorisations d’urbanisme ne peuvent pas être recherchées.',
} as const;

const KINDS: Record<Kind, { label: string; granted: string }> = {
  building: { label: 'Permis de construire', granted: 'Accordé' },
  priorDeclaration: { label: 'Déclaration préalable', granted: 'Acceptée' },
  demolition: { label: 'Permis de démolir', granted: 'Accordé' },
  development: { label: 'Permis d’aménager', granted: 'Accordé' },
};

const NATURES: Record<Nature, string> = {
  newConstruction: 'Nouvelle construction',
  extension: 'Extension',
  transformation: 'Transformation',
  transformationWithExtension: 'Transformation avec extension',
  transformationWithReduction: 'Transformation avec réduction de surface',
  reduction: 'Réduction de surface',
  worksOnExisting: 'Travaux sur l’existant',
};

const PROGRESSES: Record<Progress, string> = {
  completed: 'Travaux déclarés terminés',
  started: 'Travaux déclarés commencés',
  authorized: 'Pas de travaux déclarés',
};

const UNDECLARED_OPENING: readonly Kind[] = ['demolition', 'priorDeclaration'];

const NUMBER_PARTS = [2, 3, 3, 2, 5] as const;

export function permitKindLabel(kind: Kind): string {
  return KINDS[kind].label;
}

export function permitDateLabel({
  kind,
  authorizedOn,
}: DwellingPermit): string {
  const { granted } = KINDS[kind];
  return authorizedOn === null
    ? `${granted}, date non renseignée`
    : `${granted} le ${dayLabel(authorizedOn)}`;
}

function created(count: number | null, one: string, many: string) {
  if (count === null) return null;
  return `${formatWholeNumber(count)} ${count > 1 ? many : one}`;
}

function permitProjectLabel(permit: DwellingPermit): string | null {
  const parts = [
    permit.nature === null ? null : NATURES[permit.nature],
    created(permit.createdDwellings, 'logement créé', 'logements créés'),
    created(
      permit.createdHousingArea,
      'm² d’habitation créé',
      'm² d’habitation créés',
    ),
    created(
      permit.createdPremisesArea,
      'm² de locaux non résidentiels créé',
      'm² de locaux non résidentiels créés',
    ),
  ].filter((part) => part !== null);
  return parts.length === 0 ? null : parts.join(' · ');
}

function permitProgressLabel({
  kind,
  progress,
}: DwellingPermit): string | null {
  if (progress === null) return null;
  if (progress === 'authorized' && UNDECLARED_OPENING.includes(kind)) {
    return null;
  }
  return PROGRESSES[progress];
}

function permitNumberLabel(number: string): string {
  const total = NUMBER_PARTS.reduce((sum, length) => sum + length, 0);
  if (number.length !== total) return `N° ${number}`;
  let start = 0;
  const parts = NUMBER_PARTS.map((length) => {
    const part = number.slice(start, start + length);
    start += length;
    return part;
  });
  return `N° ${parts.join(' ')}`;
}

function permitLinkLabel({ kind, link }: DwellingPermit): string | null {
  if (link !== 'address') return null;
  const attached = kind === 'priorDeclaration' ? 'Rattachée' : 'Rattaché';
  return `${attached} par l’adresse, à vérifier`;
}

export function permitLines(permit: DwellingPermit): string[] {
  return [
    permitProjectLabel(permit),
    permitProgressLabel(permit),
    permitNumberLabel(permit.number),
    permitLinkLabel(permit),
  ].filter((line) => line !== null);
}

export function noPermitMessage(parcelCount: number): string {
  if (parcelCount === 0) return PERMITS.unknownParcel;
  const place = parcelCount === 1 ? 'cette parcelle' : 'ces parcelles';
  return `Aucune autorisation d’urbanisme repérée sur ${place} depuis 2013. ${SCOPE}`;
}

export function moreLabel(hiddenCount: number): string {
  return hiddenCount === 1
    ? 'Afficher l’autre'
    : `Afficher les ${formatWholeNumber(hiddenCount)} autres`;
}
