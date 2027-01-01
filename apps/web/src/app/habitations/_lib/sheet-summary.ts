import type {
  AddressRisks,
  Dwelling,
  DwellingDiagnosis,
} from '@house-atlas/shared';
import type { SheetEntry } from '@/components/sheet-tabs';
import type { SummaryPiece } from '@/components/address-header';

import type { ReadingAlert } from '@/components/reading-panel';

import {
  collectiveHeadParts,
  collectivePassoireSentence,
} from './collective-format';
import { areaLabel, dwellingTypeLabel } from './format';

const SHEET_ENTRIES = [
  { id: 'energie', label: 'Énergie' },
  { id: 'batiment', label: 'Bâtiment' },
  { id: 'renovation', label: 'Rénovation' },
  { id: 'copropriete', label: 'Copropriété' },
  { id: 'services', label: 'Services' },
  { id: 'risques', label: 'Risques' },
  { id: 'quartier', label: 'Quartier' },
  { id: 'references', label: 'Références' },
] as const;

export type SheetBlockId = (typeof SHEET_ENTRIES)[number]['id'] | 'maison';

interface SheetBlockEntry extends SheetEntry {
  id: SheetBlockId;
}

export const sheetEntries = ({
  iris,
  collective,
}: Pick<Dwelling, 'iris' | 'collective'>): SheetBlockEntry[] => [
  { id: 'maison', label: overviewTitle(collective) },
  ...SHEET_ENTRIES.filter(({ id }) => iris !== null || id !== 'quartier'),
];
export const overviewTitle = (collective: Dwelling['collective']) =>
  collective === null ? 'La maison' : 'L’immeuble';

const SEE_RISKS = { href: '#risques' } as const;
const SEE_ENERGY = { href: '#energie' } as const;
const PASSOIRE_LABELS: readonly string[] = ['F', 'G'];
const SEISMIC_ALERTS: Readonly<Record<number, string>> = {
  4: 'moyenne',
  5: 'forte',
};

function sheetConstructionYear({
  buildingDetails,
  constructionYear,
}: Dwelling): number | null {
  return buildingDetails?.constructionYear ?? constructionYear;
}

function dwellingPart(diagnosis: DwellingDiagnosis | null): string | null {
  const type = diagnosis?.buildingType ?? null;
  const area = diagnosis?.livingArea ?? null;
  const surface = area === null ? null : areaLabel(area);
  if (type === null) return surface;
  const name = dwellingTypeLabel(type);
  return surface === null ? name : `${name} de ${surface}`;
}

function builtPart(dwelling: Dwelling): string | null {
  const year = sheetConstructionYear(dwelling);
  if (year === null) return null;
  const built =
    dwelling.collective === null &&
    dwelling.diagnosis?.buildingType === 'maison'
      ? 'construite'
      : 'construit';
  return `${built} en ${year}`;
}

function headParts(dwelling: Dwelling): (string | null)[] {
  return dwelling.collective === null
    ? [dwellingPart(dwelling.diagnosis)]
    : collectiveHeadParts(dwelling, dwelling.collective);
}

const COMMUNE_IN_LABEL = /\b\d{5} (.+)$/;
const COMMUNE_CODE_LENGTH = 5;

function placePieces(
  { iris, address }: Dwelling,
  first: boolean,
): SummaryPiece[] {
  if (iris === null) {
    const name = COMMUNE_IN_LABEL.exec(address.label)?.[1];
    return name === undefined ? [] : [{ text: name }];
  }
  const commune: SummaryPiece = {
    text: iris.commune,
    href: `/communes/${encodeURIComponent(iris.code.slice(0, COMMUNE_CODE_LENGTH))}`,
  };
  if (iris.kind === 'wholeCommune') return [commune];
  return [
    {
      lead: first ? 'Quartier ' : 'quartier ',
      text: iris.name,
      href: `/quartiers/${encodeURIComponent(iris.code)}`,
    },
    commune,
  ];
}

export function summaryLine(dwelling: Dwelling): SummaryPiece[] {
  const parts = [...headParts(dwelling), builtPart(dwelling)].filter(
    (part) => part !== null,
  );
  return [
    ...parts.map((text, index) => ({
      text: index === 0 ? text.charAt(0).toUpperCase() + text.slice(1) : text,
    })),
    ...placePieces(dwelling, parts.length === 0),
  ];
}

function dwellingPassoireSentence(
  diagnosis: DwellingDiagnosis | null,
): string | null {
  const label = diagnosis?.energyLabel ?? null;
  if (label === null || !PASSOIRE_LABELS.includes(label)) return null;
  return `Ce logement est classé ${label}.`;
}

function passoireSentence({ diagnosis, collective }: Dwelling): string | null {
  return collective === null
    ? dwellingPassoireSentence(diagnosis)
    : collectivePassoireSentence(collective);
}

function energyAlert(dwelling: Dwelling): ReadingAlert[] {
  const sentence = passoireSentence(dwelling);
  return sentence === null
    ? []
    : [{ title: 'Passoire énergétique', sentence, ...SEE_ENERGY }];
}

function claySentence({ collective, buildingDetails }: Dwelling): string {
  const usage = buildingDetails?.usage ?? null;
  const notHousing =
    collective !== null || (usage !== null && usage !== 'individualHousing');
  return notHousing
    ? 'Le sol peut bouger et fissurer le bâtiment.'
    : 'Le sol peut bouger et fissurer la maison.';
}

function clayAlert(
  dwelling: Dwelling,
  risks: AddressRisks | null,
): ReadingAlert[] {
  if (risks?.clayExposure !== 'high') return [];
  return [
    {
      title: 'Argiles : exposition forte',
      sentence: claySentence(dwelling),
      ...SEE_RISKS,
    },
  ];
}

function radonAlert(risks: AddressRisks | null): ReadingAlert[] {
  if (risks?.radonClass !== 3) return [];
  return [
    {
      title: 'Radon : potentiel élevé dans la commune',
      sentence: 'Une mesure dans le logement est conseillée.',
      ...SEE_RISKS,
    },
  ];
}

function seismicAlert(risks: AddressRisks | null): ReadingAlert[] {
  const zone = risks?.seismicZone ?? null;
  const level = zone === null ? undefined : SEISMIC_ALERTS[zone];
  if (level === undefined) return [];
  return [
    {
      title: `Sismicité ${level} dans la commune`,
      sentence: 'Des règles de construction parasismique s’appliquent.',
      ...SEE_RISKS,
    },
  ];
}

export function sheetAlerts(
  dwelling: Dwelling,
  risks: AddressRisks | null,
): ReadingAlert[] {
  return [
    ...clayAlert(dwelling, risks),
    ...energyAlert(dwelling),
    ...radonAlert(risks),
    ...seismicAlert(risks),
  ];
}
