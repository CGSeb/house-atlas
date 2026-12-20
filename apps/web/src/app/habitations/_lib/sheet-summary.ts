import type {
  AddressRisks,
  Dwelling,
  DwellingDiagnosis,
} from '@house-atlas/shared';
import type { SummaryAlert } from '@/components/dwelling-summary';
import type { SheetEntry } from '@/components/sheet-tabs';
import type { SummaryPiece } from '@/components/address-header';

import {
  collectiveHeadParts,
  collectivePassoireText,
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

const SEE_RISKS = { href: '#risques', linkLabel: 'Voir les risques' } as const;
const SEE_ENERGY = { href: '#energie', linkLabel: 'Voir l’énergie' } as const;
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

function dwellingPassoireText(
  diagnosis: DwellingDiagnosis | null,
): string | null {
  const label = diagnosis?.energyLabel ?? null;
  if (label === null || !PASSOIRE_LABELS.includes(label)) return null;
  return `Étiquette énergie ${label} : ce logement est classé passoire énergétique (étiquette F ou G).`;
}

function energyAlert({ diagnosis, collective }: Dwelling): SummaryAlert[] {
  const text =
    collective === null
      ? dwellingPassoireText(diagnosis)
      : collectivePassoireText(collective);
  return text === null ? [] : [{ text, ...SEE_ENERGY }];
}

function clayAlert(risks: AddressRisks | null): SummaryAlert[] {
  if (risks?.clayExposure !== 'high') return [];
  return [
    {
      text: 'Exposition forte au retrait-gonflement des argiles à cette adresse : le sol peut bouger et fissurer les maisons.',
      ...SEE_RISKS,
    },
  ];
}

function radonAlert(risks: AddressRisks | null): SummaryAlert[] {
  if (risks?.radonClass !== 3) return [];
  return [
    {
      text: 'Potentiel radon élevé dans la commune (catégorie 3) : une mesure du radon dans le logement est conseillée.',
      ...SEE_RISKS,
    },
  ];
}

function seismicAlert(risks: AddressRisks | null): SummaryAlert[] {
  const zone = risks?.seismicZone ?? null;
  const level = zone === null ? undefined : SEISMIC_ALERTS[zone];
  if (level === undefined) return [];
  return [
    {
      text: `Sismicité ${level} dans la commune (zone ${zone}) : des règles de construction parasismique s’appliquent.`,
      ...SEE_RISKS,
    },
  ];
}

export function sheetAlerts(
  dwelling: Dwelling,
  risks: AddressRisks | null,
): SummaryAlert[] {
  return [
    ...clayAlert(risks),
    ...energyAlert(dwelling),
    ...radonAlert(risks),
    ...seismicAlert(risks),
  ];
}
