import type {
  AddressRisks,
  Dwelling,
  DwellingDiagnosis,
} from '@house-atlas/shared';
import type {
  SummaryAlert,
  SummaryFigure,
  SummaryLabel,
} from '@/components/dwelling-summary';
import type { SheetEntry } from '@/components/sheet-tabs';
import type { SummaryPiece } from '@/components/address-header';
import { plural } from '@/lib/count-format';
import { MISSING } from '@/lib/missing-data';
import {
  apartmentsFigure,
  collectiveHeadParts,
  collectiveLabelTile,
  collectivePassoireText,
} from './collective-format';
import {
  UNKNOWN_LABEL,
  areaLabel,
  diagnosisTitle,
  dwellingTypeLabel,
} from './format';
import { modesLabel, nearestStopLabel } from './nearby-services-format';
import type { NearbyServicesState } from './use-nearby-services';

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

export type SheetBlockId = (typeof SHEET_ENTRIES)[number]['id'];

interface SheetBlockEntry extends SheetEntry {
  id: SheetBlockId;
}

export const sheetEntries = ({
  iris,
}: Pick<Dwelling, 'iris'>): SheetBlockEntry[] =>
  SHEET_ENTRIES.filter(({ id }) => iris !== null || id !== 'quartier');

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

export function energyTile({ diagnosis, collective }: Dwelling): SummaryLabel {
  return (
    (collective === null ? null : collectiveLabelTile(collective, 'energy')) ??
    dwellingEnergyTile(diagnosis)
  );
}

export function climateTile({ diagnosis, collective }: Dwelling): SummaryLabel {
  return (
    (collective === null ? null : collectiveLabelTile(collective, 'climate')) ??
    dwellingClimateTile(diagnosis)
  );
}

function dwellingEnergyTile(diagnosis: DwellingDiagnosis | null): SummaryLabel {
  if (diagnosis === null) return { label: null, missing: MISSING.diagnosis };
  if (diagnosis.energyLabel === null)
    return { label: null, missing: UNKNOWN_LABEL };
  return {
    label: diagnosis.energyLabel,
    missing: UNKNOWN_LABEL,
    detail: diagnosisTitle(diagnosis),
  };
}

function dwellingClimateTile(
  diagnosis: DwellingDiagnosis | null,
): SummaryLabel {
  return diagnosis === null
    ? { label: null, missing: MISSING.diagnosis }
    : { label: diagnosis.climateLabel, missing: UNKNOWN_LABEL };
}

function figure(
  title: string,
  value: string | null,
  missing: string,
  context: string | null,
): SummaryFigure {
  if (value === null) return { title, value: missing, missing: true };
  return context === null ? { title, value } : { title, value, context };
}

export function dwellingFigure({
  diagnosis,
  collective,
}: Dwelling): SummaryFigure {
  if (collective !== null) return apartmentsFigure(collective);
  const area = diagnosis?.livingArea ?? null;
  const type = diagnosis?.buildingType ?? null;
  return figure(
    'Logement',
    area === null ? null : areaLabel(area),
    MISSING.area,
    type === null ? null : dwellingTypeLabel(type),
  );
}

export function constructionFigure(dwelling: Dwelling): SummaryFigure {
  const year = sheetConstructionYear(dwelling);
  const levels = dwelling.buildingDetails?.levelCount ?? null;
  return figure(
    'Construction',
    year === null ? null : String(year),
    MISSING.year,
    levels === null ? null : plural(levels, 'niveau', 'niveaux'),
  );
}

const TRANSPORT = 'Transport le plus proche';

export function transportFigure(state: NearbyServicesState): SummaryFigure {
  switch (state.status) {
    case 'loading':
      return { title: TRANSPORT, value: 'Chargement…', missing: true };
    case 'error':
      return {
        title: TRANSPORT,
        value: 'Indisponible pour le moment',
        missing: true,
      };
    case 'ready': {
      const { stop } = state.services;
      if (stop === null) {
        return {
          title: TRANSPORT,
          value: nearestStopLabel(stop),
          missing: true,
        };
      }
      const context = [modesLabel(stop.lines), stop.name]
        .filter((part) => part !== null)
        .join(' · ');
      return { title: TRANSPORT, value: nearestStopLabel(stop), context };
    }
  }
}
